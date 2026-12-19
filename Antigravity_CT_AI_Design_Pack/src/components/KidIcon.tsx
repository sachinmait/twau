import {
  faAward,
  faBookOpenReader,
  faCompass,
  faFlask,
  faLightbulb,
  faPuzzlePiece,
  faScaleBalanced,
  faSeedling,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export type KidIconName =
  | 'seedling'
  | 'puzzle'
  | 'flask'
  | 'scale'
  | 'compass'
  | 'award'
  | 'lightbulb'
  | 'reader';

const ICON_MAP: Record<KidIconName, IconDefinition> = {
  seedling: faSeedling,
  puzzle: faPuzzlePiece,
  flask: faFlask,
  scale: faScaleBalanced,
  compass: faCompass,
  award: faAward,
  lightbulb: faLightbulb,
  reader: faBookOpenReader,
};

export function KidIcon({
  name,
  size = 15,
}: {
  name: KidIconName;
  size?: number;
}) {
  return (
    <FontAwesomeIcon
      icon={ICON_MAP[name]}
      aria-hidden="true"
      style={{ width: size, height: size, flexShrink: 0 }}
    />
  );
}
