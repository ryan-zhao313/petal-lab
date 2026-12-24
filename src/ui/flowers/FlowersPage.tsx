import { catalog } from '../../domain/catalog';
import { careSteps, flowerGuide } from '../../domain/flowerGuide';
import { STEM_ROLES } from '../../domain/types';
import { ROLE_HINTS, ROLE_NAMES } from '../builder/StemTray';
import { StemPortrait } from '../drawing/StemPortrait';

export function FlowersPage() {
  return (
    <div className="page">
      <h1>Flowers and care</h1>
      <p className="lead">What each stem does in a bouquet, when to buy it, and how to make it last.</p>

      <section className="care">
        <h2>Make any bunch last longer</h2>
        <ol>
          {careSteps.map(({ title, text }) => (
            <li key={title}>
              <strong>{title}.</strong> {text}
            </li>
          ))}
        </ol>
      </section>

      {STEM_ROLES.map((role) => (
        <section key={role} className="flower-group">
          <h2>
            {ROLE_NAMES[role]} <span>{ROLE_HINTS[role]}</span>
          </h2>
          <ul>
            {catalog.stems
              .filter((stem) => stem.role === role)
              .map((stem) => {
                const guide = flowerGuide[stem.id]!;
                const [minDays, maxDays] = guide.vaseLifeDays;
                return (
                  <li key={stem.id}>
                    <StemPortrait stem={stem} />
                    <div>
                      <h3>{stem.name}</h3>
                      <p className="flower-facts">
                        {guide.season}. Lasts {minDays} to {maxDays} days.
                      </p>
                      <p>{guide.care}</p>
                      {guide.petWarning && (
                        <p className="pet-warning">
                          <strong>Pets:</strong> {guide.petWarning}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
      <p className="lead flowers-note">
        Only the riskiest flowers carry a pet warning here. Many others can upset a pet's stomach, so check with your vet or a
        poison helpline before you bring a bouquet home.
      </p>
    </div>
  );
}
