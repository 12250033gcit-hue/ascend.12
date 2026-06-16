import TopNav from './TopNav'
import BottomNav from './BottomNav'
import RobotMascot from './RobotMascot'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen" style={{ background: '#f8f5f0' }}>
      <TopNav />
      <main className="pb-20 md:pb-0 relative">{children}</main>
      <BottomNav />
      <RobotMascot />
    </div>
  )
}
