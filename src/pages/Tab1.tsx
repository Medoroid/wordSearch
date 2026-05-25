import {
  IonButton,
  IonContent,
  IonPage
} from '@ionic/react';
// import { useNavigate } from 'react-router-dom';
import './Tab1.css';
import background from '../assets/ChatGPT Image 26 مارس 2026، 05_33_59 م.png';

const Tab1: React.FC = () => {

  // const navigate = useNavigate();

  return (
    <IonPage
      style={{
        backgroundImage: `url(${background})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <IonContent
        fullscreen
        style={{ '--background': 'transparent' }}
      >
        <div className="w-full h-full flex flex-col items-center justify-center text-center px-6">

          <h1 className="text-3xl font-extrabold mb-6 bg-white/80 px-6 py-3 rounded-2xl shadow-lg">
            🔍 لعبة البحث عن الكلمات
          </h1>

          <p className="mb-8 text-lg bg-white/70 px-4 py-2 rounded-xl"  dir='rtl'>
            اكتشف الكلمات المخفية بأسرع وقت ممكن!
          </p>

          <IonButton  routerLink="/tab2"
            className="cssbuttons-io-button btn-style "
            // onClick={() => navigate('/game')}
          >
            Get started
            <div className="icon">
              <svg height={24} width={24} viewBox="0 0 24 24">
                <path d="M0 0h24v24H0z" fill="none" />
                <path d="M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z" fill="currentColor" />
              </svg>
            </div>
          </IonButton>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Tab1;