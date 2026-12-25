import { business } from '@/content/site';
import ausVersion1 from '@/app/sitemap';

export default function sitemap() {
  return [...ausVersion1(), { url: `${business.domain}/ringana`, changeFrequency: 'monthly', priority: 0.7 }];
}
