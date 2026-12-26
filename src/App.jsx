import { lazy, Suspense, useEffect } from 'react'
import { useGame } from './store/gameStore'
import { playMusic, setVolumes } from './systems/audio'
import LoadingScreen from './components/menus/LoadingScreen'
import WelcomeScreen from './components/menus/WelcomeScreen'
import MainMenu from './components/menus/MainMenu'
import ChapterSelect from './components/menus/ChapterSelect'
import ChapterIntro from './components/romantic/ChapterIntro'
import MissionBoard from './components/missions/MissionBoard'
import Wardrobe from './components/character/Wardrobe'
import Results from './components/menus/Results'
import LetterScreen from './components/romantic/LetterScreen'
import MemoryGallery from './components/romantic/MemoryGallery'
import GiftCollection from './components/romantic/GiftCollection'
import Achievements from './components/menus/Achievements'
import Settings from './components/menus/Settings'
import ErrorBoundary from './components/ui/ErrorBoundary'

const GamePage = lazy(() => import('./pages/GamePage'))
const FinalEnding = lazy(() => import('./components/romantic/FinalEnding'))

const SCREENS = {
  loading: LoadingScreen,
  welcome: WelcomeScreen,
  menu: MainMenu,
  chapters: ChapterSelect,
  intro: ChapterIntro,
  missions: MissionBoard,
  wardrobe: Wardrobe,
  game: GamePage,
  results: Results,
  letter: LetterScreen,
  gallery: MemoryGallery,
  gifts: GiftCollection,
  achievements: Achievements,
  settings: Settings,
  ending: FinalEnding,
}

const MUSIC = { menu: 'menu', chapters: 'menu', missions: 'menu', wardrobe: 'menu', results: 'menu', gifts: 'menu', achievements: 'menu', settings: 'menu', intro: 'memory', letter: 'memory', gallery: 'memory', ending: 'ending' }

export default function App() {
  const screen = useGame((s) => s.screen)
  const settings = useGame((s) => s.save.settings)

  useEffect(() => setVolumes(settings.music, settings.sfx), [settings.music, settings.sfx])
  useEffect(() => {
    if (MUSIC[screen]) playMusic(MUSIC[screen])
  }, [screen])

  const Comp = SCREENS[screen] || MainMenu
  return (
    <ErrorBoundary key={screen}>
      <Suspense fallback={<LoadingScreen auto={false} />}>
        <Comp />
      </Suspense>
    </ErrorBoundary>
  )
}
