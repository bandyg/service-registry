# How a service uses this SDK

    In ANY microservice:

    Install :
        npm install git+ssh://git@github.com/bandyg/service-registry.git#v1.0.0

    Use it :
        import { EtcdRegistry } from '@bandyg/service-registry';

        const registry = new EtcdRegistry({
        etcdEndpoints: ['http://127.0.0.1:2379'],
        serviceName: 'user-service',
        serviceId: `user-service-${process.pid}`,
        host: '10.0.0.12',
        port: 3000,
        ttl: 10
        });

        await registry.register();