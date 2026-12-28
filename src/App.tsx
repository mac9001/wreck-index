import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ComparePage } from './pages/ComparePage';
import { GroupPage } from './pages/GroupPage';
import { HomePage } from './pages/HomePage';
import { ListDetailPage } from './pages/ListDetailPage';
import { ListsIndexPage } from './pages/ListsIndexPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';
import { WreckDetailPage } from './pages/WreckDetailPage';
import { WrecksPage } from './pages/WrecksPage';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/wrecks/" element={<WrecksPage />} />
        <Route path="/wrecks" element={<WrecksPage />} />
        <Route path="/wrecks/:id/" element={<WreckDetailPage />} />
        <Route path="/wrecks/:id" element={<WreckDetailPage />} />
        <Route path="/compare/" element={<ComparePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/lists/" element={<ListsIndexPage />} />
        <Route path="/lists" element={<ListsIndexPage />} />
        <Route path="/lists/:id/" element={<ListDetailPage />} />
        <Route path="/lists/:id" element={<ListDetailPage />} />
        <Route path="/basins/:id/" element={<GroupPage kind="basin" />} />
        <Route path="/basins/:id" element={<GroupPage kind="basin" />} />
        <Route path="/classes/:id/" element={<GroupPage kind="class" />} />
        <Route path="/classes/:id" element={<GroupPage kind="class" />} />
        <Route path="/causes/:id/" element={<GroupPage kind="cause" />} />
        <Route path="/causes/:id" element={<GroupPage kind="cause" />} />
        <Route path="/eras/:id/" element={<GroupPage kind="era" />} />
        <Route path="/eras/:id" element={<GroupPage kind="era" />} />
        <Route path="/statuses/:id/" element={<GroupPage kind="status" />} />
        <Route path="/statuses/:id" element={<GroupPage kind="status" />} />
        <Route path="/about/" element={<AboutPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact/" element={<ContactPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy/" element={<PrivacyPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms/" element={<TermsPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
}
