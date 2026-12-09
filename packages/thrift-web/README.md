# Welcome to Thrift.

An [ecommerce marketplace](https://web.thrift-commerce.workers.dev) that combines the discoverability of a platform with the empowerment of individual vendors, offering them the option to build custom store sites.

Production runs on Cloudflare Workers. The [web deployment workflow](../../.github/workflows/deploy-web-to-cloudflare.yml) uses `NEXT_PUBLIC_SERVER=https://api.thrift-commerce.workers.dev`. For deployed smoke tests, set `SMOKE_WEB_URL=https://web.thrift-commerce.workers.dev` and `SMOKE_API_URL=https://api.thrift-commerce.workers.dev`.
