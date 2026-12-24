import { catalog } from '../domain/catalog';
import { Builder } from './builder/Builder';

const EMPTY_BOUQUET = { vaseId: 'classic-cylinder', stems: [] };

export function App() {
  return (
    <>
      <header className="site-header">
        <h1>PetalLab</h1>
      </header>
      <main>
        <Builder slot="free" rubric={catalog.rubrics[0]!} start={EMPTY_BOUQUET} />
      </main>
    </>
  );
}
