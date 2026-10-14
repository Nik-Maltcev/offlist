import {env} from 'cloudflare:workers';
import {SearchStore} from '../lib/search-store';
export function searchStore(){if(!env.DB)throw new Error('Хранилище поисков пока недоступно. Повторите позже.');return new SearchStore(env.DB);}
