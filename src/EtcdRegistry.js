import { Etcd3 } from 'etcd3';

export default class EtcdRegistry {
  constructor({
    etcdEndpoints,
    serviceName,
    serviceId,
    host,
    port,
    ttl = 10
  }) {
    this.client = new Etcd3({ hosts: etcdEndpoints });

    this.serviceName = serviceName;
    this.serviceId = serviceId;
    this.host = host;
    this.port = port;
    this.ttl = ttl;

    this.lease = null;
    this.key = `/services/${serviceName}/${serviceId}`;
  }

  async register() {
    // 1️⃣ Create lease
    this.lease = this.client.lease(this.ttl);

    // 2️⃣ Keepalive error handling
    this.lease.on('lost', async () => {
      console.error(`[registry] lease lost, re-registering...`);
      await this.register();
    });

    // 3️⃣ Put service info under lease
    await this.lease.put(this.key).value(
      JSON.stringify({
        serviceName: this.serviceName,
        serviceId: this.serviceId,
        host: this.host,
        port: this.port,
        timestamp: Date.now()
      })
    );

    console.log(`[registry] registered ${this.key}`);

    // 4️⃣ Handle shutdown
    this._handleShutdown();
  }

  async deregister() {
    try {
      if (this.lease) {
        await this.lease.revoke();
        console.log(`[registry] deregistered ${this.key}`);
      }
    } catch (err) {
      console.error('[registry] deregister failed', err);
    } finally {
      await this.client.close();
    }
  }

  _handleShutdown() {
    const shutdown = async () => {
      console.log('[registry] shutting down...');
      await this.deregister();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }
}
