import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonButton,
  IonButtons,
  IonHeader,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  IonTitle,
  IonToolbar,
  setupIonicReact
} from '@ionic/react';
import { IoGameController } from "react-icons/io5";
import { IonReactRouter } from '@ionic/react-router';
import { FaVolumeMute } from "react-icons/fa";
import { MdMusicNote } from "react-icons/md";
import { FaHome } from "react-icons/fa";
import Tab1 from './pages/Tab1';
import Tab2 from './pages/Tab2';
import Tab3 from './pages/Tab3';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */

// dark mod

// import '@ionic/react/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';
import './tailwind.css'
import { useEffect, useRef, useState } from 'react';


setupIonicReact();

const App: React.FC = () => {
  const [musicOn, setMusicOn] = useState(true)
  const musicRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const music = new Audio('/sounds/cyberwave-orchestra-puzzle-game-loop-bright-casual-video-game-music-249201.mp3')

    music.loop = true
    music.volume = 0.1

    musicRef.current = music

    return () => {
      music.pause()
    }
  }, [])

  const toggleMusic = () => {
    const next = !musicOn
    setMusicOn(next)

    if (!musicRef.current) return

    if (next) {
      musicRef.current.play().catch(() => {})
    } else {
      musicRef.current.pause()
    }
  }

  return (
    <IonApp>
      <IonHeader className='bg-transparent !shadow-none'>
        <IonToolbar>
          <IonButtons slot="end">
            <IonButton
              fill="clear"
              color="medium"
              onClick={toggleMusic}
              style={{ padding: '0.2rem', minWidth: '2.5rem', height: '2.5rem' }}
            >
              {musicOn ? <MdMusicNote /> : <FaVolumeMute />}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonReactRouter>
        <IonTabs>

          <IonRouterOutlet>
            <Route exact path="/tab1">
              <Tab1 />
            </Route>

            <Route exact path="/tab2">
              <Tab2 />
            </Route>

            <Route exact path="/">
              <Redirect to="/tab1" />
            </Route>
          </IonRouterOutlet>

          <IonTabBar slot="bottom">
            <IonTabButton tab="tab1" href="/tab1">
              <FaHome className='text-2xl text-[rgb(0,191,255)]' />
              <IonLabel className='text-xl text-[deepskyblue]'>الرئيسية</IonLabel>
            </IonTabButton>

            <IonTabButton tab="tab2" href="/tab2">
              <IoGameController className='text-2xl text-[deepskyblue]' />
              <IonLabel className='text-xl text-[deepskyblue]'>المرحلة</IonLabel>
            </IonTabButton>
          </IonTabBar>

        </IonTabs>
      </IonReactRouter>
    </IonApp>
  )
}

export default App;
