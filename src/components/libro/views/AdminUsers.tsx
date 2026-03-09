import { useState, useEffect } from "react";
import { MagnifyingGlass, UserPlus, PencilSimple, Trash, LockSimple, LockOpen, Eye } from "@phosphor-icons/react";
import GlassPanel from "@/components/libro/GlassPanel";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface Member {
  id: number;
  member_id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  account_status: string;
  borrowed_books_count: number;
  created_at: string;
  department?: string;
  membership_type?: string;
}

const AdminUsers = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [memberDetails, setMemberDetails] = useState<any>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    username: "",
    password: "",
    role: "user",
    department: "",
    membership_type: "Standard"
  });

  useEffect(() => {
    fetchMembers();
  }, [currentPage, roleFilter, statusFilter, searchTerm]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "10"
      });

      if (roleFilter !== "all") params.append("role", roleFilter);
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (searchTerm) params.append("search", searchTerm);

      const response = await fetch(`/api/admin/members?${params}`);
      const data = await response.json();

      setMembers(data.members);
      setTotalPages(data.pagination.pages);
    } catch (error) {
      console.error("Error fetching members:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async () => {
    try {
      const response = await fetch("/api/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setAddModalOpen(false);
        resetForm();
        fetchMembers();
      }
    } catch (error) {
      console.error("Error adding member:", error);
    }
  };

  const handleUpdateMember = async () => {
    if (!selectedMember) return;

    try {
      const response = await fetch(`/api/admin/members/${selectedMember.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setEditModalOpen(false);
        resetForm();
        fetchMembers();
      }
    } catch (error) {
      console.error("Error updating member:", error);
    }
  };

  const handleToggleStatus = async (member: Member) => {
    const newStatus = member.account_status === "active" ? "suspended" : "active";

    try {
      const response = await fetch(`/api/admin/members/${member.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        fetchMembers();
      }
    } catch (error) {
      console.error("Error toggling status:", error);
    }
  };

  const handleDeleteMember = async (id: number) => {
    if (!confirm("Are you sure you want to delete this member?")) return;

    try {
      const response = await fetch(`/api/admin/members/${id}`, {
        method: "DELETE"
      });

      if (response.ok) {
        fetchMembers();
      }
    } catch (error) {
      console.error("Error deleting member:", error);
    }
  };

  const openEditModal = (member: Member) => {
    setSelectedMember(member);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone || "",
      username: "",
      password: "",
      role: member.role,
      department: member.department || "",
      membership_type: member.membership_type || "Standard"
    });
    setEditModalOpen(true);
  };

  const openViewModal = async (member: Member) => {
    setSelectedMember(member);
    setViewModalOpen(true);

    try {
      const response = await fetch(`/api/admin/members/${member.id}`);
      const data = await response.json();
      setMemberDetails(data);
    } catch (error) {
      console.error("Error fetching member details:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      username: "",
      password: "",
      role: "user",
      department: "",
      membership_type: "Standard"
    });
    setSelectedMember(null);
  };

  return (
    <section className="space-y-6 animate-fadeIn">
      <GlassPanel className="p-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Member Management</h2>
            <p className="text-muted-foreground">View and manage library members</p>
          </div>
          <Button onClick={() => setAddModalOpen(true)} className="flex items-center gap-2">
            <UserPlus weight="bold" size={18} />
            Add Member
          </Button>
        </div>
      </GlassPanel>

      {/* Filters */}
      <GlassPanel className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <Input
              placeholder="Search by name, email, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="user">User</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </GlassPanel>

      {/* Members Table */}
      <GlassPanel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs uppercase text-muted-foreground border-b border-border bg-foreground/5">
                <th className="p-4">Member ID</th>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Books</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    Loading...
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    No members found
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id} className="hover:bg-foreground/5">
                    <td className="p-4 font-mono text-xs">{member.member_id}</td>
                    <td className="p-4 font-semibold">{member.name}</td>
                    <td className="p-4 text-muted-foreground">{member.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        member.role === 'admin' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                      }`}>
                        {member.role}
                      </span>
                    </td>
                    <td className="p-4">{member.borrowed_books_count}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        member.account_status === 'active' 
                          ? 'bg-success text-success-foreground' 
                          : 'bg-failed text-failed-foreground'
                      }`}>
                        {member.account_status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openViewModal(member)}
                          className="p-2 hover:bg-background/60 rounded transition-colors"
                          title="View Profile"
                        >
                          <Eye weight="bold" size={16} />
                        </button>
                        <button
                          onClick={() => openEditModal(member)}
                          className="p-2 hover:bg-background/60 rounded transition-colors"
                          title="Edit"
                        >
                          <PencilSimple weight="bold" size={16} />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(member)}
                          className="p-2 hover:bg-background/60 rounded transition-colors"
                          title={member.account_status === 'active' ? 'Suspend' : 'Activate'}
                        >
                          {member.account_status === 'active' ? (
                            <LockSimple weight="bold" size={16} className="text-pending" />
                          ) : (
                            <LockOpen weight="bold" size={16} className="text-success" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteMember(member.id)}
                          className="p-2 hover:bg-background/60 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash weight="bold" size={16} className="text-failed" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 p-4 border-t border-border">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </GlassPanel>

      {/* Add Member Modal */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Full Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
              />
            </div>
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john@example.com"
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1234567890"
              />
            </div>
            <div>
              <Label>Password *</Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Department</Label>
              <Input
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="Engineering, Arts, etc."
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleAddMember} className="flex-1">Create Member</Button>
              <Button variant="outline" onClick={() => { setAddModalOpen(false); resetForm(); }}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Member Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleUpdateMember} className="flex-1">Update Member</Button>
              <Button variant="outline" onClick={() => { setEditModalOpen(false); resetForm(); }}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Member Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Member Profile</DialogTitle>
          </DialogHeader>
          {memberDetails && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Member ID</p>
                  <p className="font-mono font-bold">{memberDetails.member.member_id}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Name</p>
                  <p className="font-bold">{memberDetails.member.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p>{memberDetails.member.email}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p>{memberDetails.member.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Role</p>
                  <p className="capitalize">{memberDetails.member.role}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="capitalize">{memberDetails.member.account_status}</p>
                </div>
              </div>

              <div>
                <h4 className="font-bold mb-2">Currently Borrowed Books</h4>
                {memberDetails.borrowed_books.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No books currently borrowed</p>
                ) : (
                  <div className="space-y-2">
                    {memberDetails.borrowed_books.map((book: any) => (
                      <div key={book.id} className="p-3 bg-background/40 rounded-lg border border-border">
                        <p className="font-semibold text-sm">{book.title}</p>
                        <p className="text-xs text-muted-foreground">Due: {book.due_date || 'N/A'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default AdminUsers;
