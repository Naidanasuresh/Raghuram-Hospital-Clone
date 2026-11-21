// src/pages/portal/NotFoundPage.jsx

import React from 'react';
import { Compass } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { Card, EmptyState, Button } from '../../components/portal/ui';

export const NotFoundPage = () => {
  const { navigate } = useRouter();
  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <Card>
        <EmptyState icon={Compass} title="Page not found" action={<Button onClick={() => navigate('/')}>Go to home page</Button>}>
          The page you are looking for does not exist or has moved.
        </EmptyState>
      </Card>
    </div>
  );
};

export default NotFoundPage;
