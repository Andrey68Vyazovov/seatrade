import { Spinner } from '@/library/ui/spinner'

function Loader() {
  return (
    <div className='min-h-screen flex items-center justify-center'>
      <Spinner className='size-12 text-primary' />
    </div>
  )
}

export { Loader }
