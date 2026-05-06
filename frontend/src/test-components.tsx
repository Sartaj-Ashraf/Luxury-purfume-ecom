// Test file to isolate component import issues
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

console.log('Navbar:', typeof Navbar);
console.log('Footer:', typeof Footer);

export default function TestPage() {
  return (
    <div>
      <p>Testing components</p>
    </div>
  );
}
