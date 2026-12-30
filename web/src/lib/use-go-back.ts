import { useLocation, useNavigate } from 'react-router'

/** Goes to the page before, or to the fallback when the visit started here. */
export function useGoBack(fallback: string) {
  const navigate = useNavigate()
  const { key } = useLocation()

  return () => {
    // "default": this is the first page of the visit
    if (key === 'default') void navigate(fallback)
    else void navigate(-1)
  }
}
