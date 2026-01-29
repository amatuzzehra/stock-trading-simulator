import Header from './Header';
import '../App.css';

export default function Layout({ children }) {
  return (
    <>
      <Header />
      <div className="app-container">
        <main className="main-content">
          {children}
        </main>
      </div>
    </>
  );
}
