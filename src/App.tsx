
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { PDFManager } from './components/PDFManager'

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-zinc-950 text-zinc-200">
        <header className="border-b border-zinc-800 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded" />
            <div>
              <div className="font-semibold tracking-tight">PDF Manager</div>
              <div className="text-[10px] text-zinc-500 -mt-0.5">enterprise grade</div>
            </div>
          </div>
          <div className="text-xs text-zinc-500">v1.0 • PWA ready</div>
        </header>
        <PDFManager />
      </div>
      <Toaster position="top-center" richColors closeButton />
    </QueryClientProvider>
  )
}

export default App
