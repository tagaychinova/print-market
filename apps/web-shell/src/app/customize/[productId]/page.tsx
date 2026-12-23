import { RemoteMfeLoader } from '@/components/RemoteMfeLoader';

export default function CustomizePage({ params }: { params: { productId: string } }) {
  return (
    <main className="container mx-auto py-8">
      <RemoteMfeLoader
        remoteUrl={`${process.env.NEXT_PUBLIC_MFE_CUSTOMIZER_URL}/assets/remoteEntry.js`}
        scope="mfe_customizer"
        module="./CustomizerApp"
        componentProps={{ productId: params.productId }}
      />
    </main>
  );
}
