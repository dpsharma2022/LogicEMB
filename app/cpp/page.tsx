import CategoryLearningPage from '@/components/content/CategoryLearningPage'

export default function Page() {
  return <CategoryLearningPage title={'C++ Programming'} description={'C++ tutorials and courses published through the LogicEMB content system.'} courseCategoryPattern={/(c\+\+|cpp)/i} tutorialCategories={['C++']} />
}
