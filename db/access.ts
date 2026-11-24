import {env} from 'cloudflare:workers';
import {AccessStore} from '../lib/access';
export function accessStore(){if(!env.DB)throw new Error('Хранилище пока недоступно. Повторите позже.');return new AccessStore(env.DB);}