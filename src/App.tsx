import { concert } from './models/concert'
import { ConcertHeader } from './views/concert/ConcertHeader'

export const App = () => (
  <main>
    <ConcertHeader concert={concert} />
  </main>
)
