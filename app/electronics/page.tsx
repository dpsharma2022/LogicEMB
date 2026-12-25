import CategoryLearningPage from '@/components/content/CategoryLearningPage'

export default function Page() {
  return <CategoryLearningPage title={'Electronics'} description={'Electronics learning content published through the LogicEMB content system.'} courseCategoryPattern={/electronics/i} tutorialCategories={['Electronics']} />
}
