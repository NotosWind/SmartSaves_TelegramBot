import LinkCard from './LinkCard.jsx';
import ImageCard from './ImageCard.jsx';
import DocumentCard from './DocumentCard.jsx';
import VideoCard from './VideoCard.jsx';
import VoiceCard from './VoiceCard.jsx';
import TextCard from './TextCard.jsx';

const CARD_MAP = {
  link: LinkCard,
  image: ImageCard,
  document: DocumentCard,
  video: VideoCard,
  voice: VoiceCard,
  text: TextCard,
};

export default function ItemCard({ item, onDelete }) {
  const Card = CARD_MAP[item.type] || TextCard;
  return <Card item={item} onDelete={onDelete} />;
}
