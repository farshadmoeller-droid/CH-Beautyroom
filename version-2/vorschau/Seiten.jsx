import Datenschutz from '~/app/datenschutz/page';
import Impressum from '~/app/impressum/page';
import Ringana from '~/app/ringana/page';
import Weiche from './Weiche';

export default function Seiten({ start }) {
  return <Weiche seiten={{ '/': start, '/ringana': <Ringana />, '/impressum': <Impressum />, '/datenschutz': <Datenschutz /> }} />;
}
