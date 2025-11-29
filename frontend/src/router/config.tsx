
import type { RouteObject } from 'react-router-dom';
import RagChat from '../pages/rag-chat/page';
import NotFound from '../pages/NotFound';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <RagChat />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
];

export default routes;
