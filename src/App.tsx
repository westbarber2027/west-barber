import { Appointments, Contact, Customers, Messages, More, Notifications, Profile, Promotions, Reviews, Services } from './pages.tsx'
import { Auth, Booking, Home, Splash, Success } from './flow.tsx'
import { StoreProvider, useStore } from './store.tsx'
import { BottomNav, Toast } from './ui.tsx'

const tabs = new Set(['home', 'appointments', 'customers', 'promotions', 'more'])

function Shell() {
  const { screen } = useStore()
  return (
    <div className="app">
      <main className="stage">
        {screen === 'splash' && <Splash />}
        {screen === 'auth' && <Auth />}
        {screen === 'home' && <Home />}
        {screen === 'booking' && <Booking />}
        {screen === 'success' && <Success />}
        {screen === 'appointments' && <Appointments />}
        {screen === 'customers' && <Customers />}
        {screen === 'services' && <Services />}
        {screen === 'promotions' && <Promotions />}
        {screen === 'contact' && <Contact />}
        {screen === 'more' && <More />}
        {screen === 'profile' && <Profile />}
        {screen === 'reviews' && <Reviews />}
        {screen === 'messages' && <Messages />}
        {screen === 'notifications' && <Notifications />}
      </main>
      {tabs.has(screen) && <BottomNav />}
      <Toast />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
