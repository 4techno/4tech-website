import PracticeHero from './practice-hero';
import LearningDeck from './learning-deck';
import Methodology from './methodology';
import NestTools from './nest-tools';
import PracticeIndex from './practice-index';
import styles from './practice.module.css';
import { ToolStatement, SyntaxShowcase } from './engineering-sections';

export default function NestHome() {
  return (
    <main id="main" className={`nest-home ${styles.main}`}>
      <PracticeHero />
      <LearningDeck />
      <Methodology />
      <ToolStatement />
      <NestTools />
      <SyntaxShowcase />
      <PracticeIndex />
    </main>
  );
}
