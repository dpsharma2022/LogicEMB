import CategoryLearningPage from '@/components/content/CategoryLearningPage'

export default function Page() {
  return <CategoryLearningPage title={'Java Programming'} description={'Java tutorials and courses published through the LogicEMB content system.'} courseCategoryPattern={/java/i} tutorialCategories={['Java']} />
}
