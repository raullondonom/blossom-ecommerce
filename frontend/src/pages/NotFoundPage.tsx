import { PageHeading } from '../components/PageHeading'
import { EmptyState } from '../components/PageStates'

export function NotFoundPage() {
  return (
    <>
      <PageHeading title="Page not found" />
      <EmptyState message="The address may be wrong, or the page may no longer exist." />
    </>
  )
}
