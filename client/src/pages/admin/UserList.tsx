import { useEffect, useState, FormEvent } from 'react';
import API from '@/api/axiosConfig';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
// import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MoreHorizontal, Loader2 } from 'lucide-react';
import { useToast } from "../../hooks/use-toast";

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'customer' | 'wholesaler';
}

const UserList = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  
  // State for dialogs
  const [isEditOpen, setIsEditOpen] = useState(false);
  // const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<User['role']>('customer');

  const { toast } = useToast();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/users');
      setUsers(data);
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Could not fetch users." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateRole = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
        // Corresponds to 'updateUser' in user.controller.ts
        await API.put(`/users/${selectedUser._id}`, { role: editingRole });
        toast({ title: "Success", description: `User role updated to ${editingRole}.` });
        setIsEditOpen(false);
        fetchUsers(); // Refresh data
    } catch {
        toast({ variant: "destructive", title: "Error", description: "Could not update user role." });
    }
  }

  // const handleDeleteUser = async () => {
  //   if (!selectedUser) return;

  //   try {
  //       await API.delete(`/users/${selectedUser._id}`);
  //       toast({ title: "Success", description: "User has been deleted." });
  //       setIsDeleteOpen(false);
  //       fetchUsers();
  //   } catch {
  //       toast({ variant: "destructive", title: "Error", description: "Could not delete user." });
  //   }
  // }
  
  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setEditingRole(user.role);
    setIsEditOpen(true);
  }

  // const openDeleteDialog = (user: User) => {
  //   setSelectedUser(user);
  //   setIsDeleteOpen(true);
  // }

  if (loading) return <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">User Management</h1>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user._id}>
              <TableCell className="font-medium">{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell className='capitalize'>{user.role}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className='text-red-600' onClick={() => openEditDialog(user)}>Edit Role</DropdownMenuItem>
                    {/* <DropdownMenuItem className="text-red-600" onClick={() => openDeleteDialog(user)}>Delete User</DropdownMenuItem> */}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Role for {selectedUser?.name}</DialogTitle>
            <DialogDescription>
                Change the user's role. This will grant them new permissions.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateRole} className="grid gap-4 py-4">
            <Select onValueChange={(value: User['role']) => setEditingRole(value)} defaultValue={editingRole}>
                <SelectTrigger><SelectValue placeholder="Select a role" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="customer">Customer</SelectItem>
                    <SelectItem value="wholesaler">Wholesaler</SelectItem>
                </SelectContent>
            </Select>
            <DialogFooter>
                <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
       {/* <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>This action is irreversible. You will be deleting {selectedUser?.name}.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteUser} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog> */}
    </div>
  );
};

export default UserList;