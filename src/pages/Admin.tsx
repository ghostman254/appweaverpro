import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { useAdminStatus } from '@/hooks/useAdminStatus';
import { supabase } from '@/integrations/supabase/client';
import { AdminAnalytics } from '@/components/AdminAnalytics';
import { UserListCard } from '@/components/admin/UserListCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { 
  Shield, 
  Search, 
  CheckCircle2, 
  Loader2,
  AlertTriangle
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface UserProfile {
  id: string;
  user_id: string;
  display_name: string | null;
  created_at: string;
}

interface PaymentRecord {
  id: string;
  user_id: string;
  payment_status: string;
  payment_reference: string | null;
  amount: number | null;
  currency: string | null;
  paid_at: string | null;
  created_at: string;
}

type ViewMode = 'search' | 'all-users';

const Admin = () => {
  const { user } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdminStatus();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [viewMode, setViewMode] = useState<ViewMode>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [payments, setPayments] = useState<Record<string, PaymentRecord[]>>({});
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingAllUsers, setIsLoadingAllUsers] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [isMarkingPaid, setIsMarkingPaid] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [manualCurrency, setManualCurrency] = useState<'KES' | 'USD'>('KES');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const USERS_PER_PAGE = 10;

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      navigate('/');
    }
  }, [isAdmin, adminLoading, navigate]);

  const fetchPaymentsForUsers = async (userIds: string[]) => {
    if (userIds.length === 0) return {};
    
    const { data: paymentData } = await supabase
      .from('user_payments')
      .select('*')
      .in('user_id', userIds);

    const paymentsByUser: Record<string, PaymentRecord[]> = {};
    paymentData?.forEach(payment => {
      if (!paymentsByUser[payment.user_id]) {
        paymentsByUser[payment.user_id] = [];
      }
      paymentsByUser[payment.user_id].push(payment);
    });
    return paymentsByUser;
  };

  const loadAllUsers = async (page: number = 1) => {
    setIsLoadingAllUsers(true);
    setViewMode('all-users');
    setCurrentPage(page);
    
    const from = (page - 1) * USERS_PER_PAGE;
    const to = from + USERS_PER_PAGE - 1;
    
    // First get the total count
    const { count, error: countError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    
    if (countError) {
      toast({
        title: 'Failed to load users',
        description: countError.message,
        variant: 'destructive',
      });
      setIsLoadingAllUsers(false);
      return;
    }
    
    setTotalUsers(count || 0);
    
    // Then get the paginated data
    const { data: profileData, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      toast({
        title: 'Failed to load users',
        description: error.message,
        variant: 'destructive',
      });
      setIsLoadingAllUsers(false);
      return;
    }

    setAllUsers(profileData || []);

    if (profileData && profileData.length > 0) {
      const userIds = profileData.map(p => p.user_id);
      const paymentsByUser = await fetchPaymentsForUsers(userIds);
      setPayments(prev => ({ ...prev, ...paymentsByUser }));
    }

    setIsLoadingAllUsers(false);
  };

  const searchUsers = async () => {
    if (!searchQuery.trim()) {
      toast({
        title: 'Enter a search term',
        description: 'Please enter a name or email to search',
        variant: 'destructive',
      });
      return;
    }

    setIsSearching(true);
    setViewMode('search');
    
    const { data: profileData, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('display_name', `%${searchQuery}%`)
      .limit(20);

    if (error) {
      toast({
        title: 'Search failed',
        description: error.message,
        variant: 'destructive',
      });
      setIsSearching(false);
      return;
    }

    setUsers(profileData || []);

    if (profileData && profileData.length > 0) {
      const userIds = profileData.map(p => p.user_id);
      const paymentsByUser = await fetchPaymentsForUsers(userIds);
      setPayments(paymentsByUser);
    }

    setIsSearching(false);
  };

  const PAYMENT_AMOUNTS: Record<'KES' | 'USD', number> = { KES: 1500, USD: 15 };

  const handleMarkAsPaid = async () => {
    if (!selectedUser) return;

    setIsMarkingPaid(true);

    const existingPayments = payments[selectedUser.user_id] || [];
    const hasPaidRecord = existingPayments.some(p => p.payment_status === 'paid');

    if (hasPaidRecord) {
      toast({
        title: 'Already paid',
        description: 'This user already has a paid status.',
      });
      setIsMarkingPaid(false);
      setShowConfirmDialog(false);
      return;
    }

    const amount = PAYMENT_AMOUNTS[manualCurrency];
    const pendingPayment = existingPayments.find(p => p.payment_status === 'pending');

    if (pendingPayment) {
      const { error } = await supabase
        .from('user_payments')
        .update({
          payment_status: 'paid',
          paid_at: new Date().toISOString(),
          payment_reference: `ADMIN_MANUAL_${Date.now()}`,
          amount,
          currency: manualCurrency,
        })
        .eq('id', pendingPayment.id);

      if (error) {
        toast({
          title: 'Failed to update payment',
          description: error.message,
          variant: 'destructive',
        });
        setIsMarkingPaid(false);
        return;
      }
    } else {
      const { error } = await supabase
        .from('user_payments')
        .insert({
          user_id: selectedUser.user_id,
          payment_status: 'paid',
          paid_at: new Date().toISOString(),
          payment_reference: `ADMIN_MANUAL_${Date.now()}`,
          amount,
          currency: manualCurrency,
        });

      if (error) {
        toast({
          title: 'Failed to create payment',
          description: error.message,
          variant: 'destructive',
        });
        setIsMarkingPaid(false);
        return;
      }
    }

    toast({
      title: 'Payment marked as paid',
      description: `${selectedUser.display_name} now has access to the app builder.`,
    });

    // Refresh the current view
    if (viewMode === 'all-users') {
      await loadAllUsers(currentPage);
    } else {
      await searchUsers();
    }
    setIsMarkingPaid(false);
    setShowConfirmDialog(false);
    setSelectedUser(null);
  };

  const handleDeleteUser = async (userProfile: UserProfile) => {
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userProfile.id);

    if (error) {
      toast({
        title: 'Failed to delete user',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'User deleted',
      description: `${userProfile.display_name || 'User'} has been removed.`,
    });

    // Refresh the current view
    if (viewMode === 'all-users') {
      setAllUsers(prev => prev.filter(u => u.id !== userProfile.id));
    } else {
      setUsers(prev => prev.filter(u => u.id !== userProfile.id));
    }
  };

  const handleDeletePayment = async (payment: PaymentRecord) => {
    const { error } = await supabase
      .from('user_payments')
      .delete()
      .eq('id', payment.id);

    if (error) {
      toast({
        title: 'Failed to delete payment',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Payment deleted',
      description: 'Payment record has been removed.',
    });

    // Update local state
    setPayments(prev => {
      const userPayments = prev[payment.user_id] || [];
      return {
        ...prev,
        [payment.user_id]: userPayments.filter(p => p.id !== payment.id),
      };
    });
  };

  if (adminLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 py-8 md:py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            <Skeleton className="h-8 w-48 mb-8" />
            <Skeleton className="h-64 w-full" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const currentUsers = viewMode === 'all-users' ? allUsers : users;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center gap-3 mb-8">
            <Shield className="w-8 h-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Admin Dashboard
            </h1>
          </div>

          {/* Analytics Cards */}
          <AdminAnalytics onViewAllUsers={() => loadAllUsers(1)} />

          {/* Search Users Card */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" />
                Search Users
              </CardTitle>
              <CardDescription>
                Find users by name to manage their payment status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Input
                  placeholder="Search by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchUsers()}
                  className="flex-1"
                />
                <Button onClick={searchUsers} disabled={isSearching}>
                  {isSearching ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  <span className="ml-2">Search</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* User List */}
          {(viewMode === 'all-users' || users.length > 0) && (
            <UserListCard
              users={currentUsers}
              payments={payments}
              isLoading={viewMode === 'all-users' ? isLoadingAllUsers : isSearching}
              title={viewMode === 'all-users' ? 'All Users' : 'Search Results'}
              description={viewMode === 'all-users' ? 'All registered users' : 'Users matching your search'}
              onMarkAsPaid={(user) => {
                setSelectedUser(user);
                setShowConfirmDialog(true);
              }}
              onDeleteUser={handleDeleteUser}
              onDeletePayment={handleDeletePayment}
              onBack={() => setViewMode('search')}
              showBackButton={viewMode === 'all-users'}
              // Pagination props
              currentPage={currentPage}
              totalItems={totalUsers}
              itemsPerPage={USERS_PER_PAGE}
              onPageChange={(page) => loadAllUsers(page)}
              showPagination={viewMode === 'all-users'}
            />
          )}

          {/* Empty state for search */}
          {viewMode === 'search' && !isSearching && users.length === 0 && searchQuery && (
            <Card>
              <CardContent className="py-12 text-center">
                <Search className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                <p className="text-muted-foreground">No users found matching your search</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              Confirm Payment
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to mark <strong>{selectedUser?.display_name}</strong> as paid?
              This will give them full access to the app builder.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 py-2">
            <label className="text-sm font-medium text-foreground">Payment Currency</label>
            <div className="flex gap-3">
              <Button
                type="button"
                variant={manualCurrency === 'KES' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setManualCurrency('KES')}
              >
                KES 1,500
              </Button>
              <Button
                type="button"
                variant={manualCurrency === 'USD' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setManualCurrency('USD')}
              >
                USD 15
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowConfirmDialog(false);
                setSelectedUser(null);
                setManualCurrency('KES');
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleMarkAsPaid} disabled={isMarkingPaid}>
              {isMarkingPaid ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <CheckCircle2 className="w-4 h-4 mr-2" />
              )}
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Footer />
    </div>
  );
};

export default Admin;
