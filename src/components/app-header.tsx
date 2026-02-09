'use client';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { PlusCircle, User } from 'lucide-react';
import { useUser } from '@/firebase';
import { getAuth, signOut } from 'firebase/auth';

export function AppHeader() {
  const pathname = usePathname();
  const { user: mainUser, loading } = useUser();

  const getTitle = () => {
    if (pathname === '/') return 'Dashboard';
    if (pathname.startsWith('/person')) return 'Friend Details';
    if (pathname.startsWith('/add-expense')) return 'Add New Expense';
    if (pathname.startsWith('/contacts')) return 'Friends';
    return 'AmtPeek';
  };

  const handleLogout = async () => {
    const auth = getAuth();
    await signOut(auth);
    // The useUser hook will handle redirecting to a login page or updating state.
    // For now, let's just log out.
  }
  
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <h1 className="text-xl font-semibold">{getTitle()}</h1>
      <div className="ml-auto flex items-center gap-4">
        <Button asChild size="sm" className="h-8 gap-1">
          <Link href="/add-expense">
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Expense</span>
          </Link>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="overflow-hidden rounded-full">
              {loading ? <User className="h-5 w-5 animate-pulse" /> : <User className="h-5 w-5" />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{mainUser?.name || mainUser?.email || 'My Account'}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem>Support</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
