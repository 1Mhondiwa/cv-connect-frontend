import { Card } from '../ui';

// The frame of every public form: one card in the middle of the page
const AuthPage = ({ title, intro, size = 'sm', footer, children }) => (
  <main className="site-form">
    <div className={`site-form__box site-form__box--${size}`}>
      <Card>
        <div className="ui-stack">
          <div>
            <h1 className="site-form__title">{title}</h1>
            {intro && <p className="ui-item__text">{intro}</p>}
          </div>
          {children}
        </div>
      </Card>
      {footer && <p className="site-form__footer">{footer}</p>}
    </div>
  </main>
);

export default AuthPage;
