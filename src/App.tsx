import { lazy, Suspense } from 'react';
import { MainLayout } from './components/layout/MainLayout';

const ImageUploader = lazy(() =>
  import('./components/ImageUploader').then((m) => ({
    default: m.ImageUploader,
  })),
);

function App() {
  return (
    <MainLayout>
      <Suspense fallback={null}>
        <ImageUploader />
      </Suspense>
    </MainLayout>
  );
}

export default App;
