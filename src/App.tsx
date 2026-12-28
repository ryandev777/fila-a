import { useSeatSelection } from './controllers/useSeatSelection'
import { concert } from './models/concert'
import { rows } from './models/seating'
import { SeatingScreen } from './views/seating/SeatingScreen'

export const App = () => {
  const { toggle, preview, ...selection } = useSeatSelection()

  return (
    <SeatingScreen concert={concert} rows={rows} selection={selection} onToggle={toggle} onPreview={preview} />
  )
}
