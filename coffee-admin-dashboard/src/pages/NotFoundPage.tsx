import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="max-w-md text-center">
        <p className="text-sm font-bold text-coffee-gold">404</p>
        <h1 className="mt-2 text-2xl font-black text-coffee-cream">Page not found</h1>
        <p className="mt-2 text-sm text-coffee-cream/60">The admin route you requested does not exist.</p>
        <Link className="mt-6 inline-block" to="/">
          <Button>Back to dashboard</Button>
        </Link>
      </Card>
    </div>
  );
}
