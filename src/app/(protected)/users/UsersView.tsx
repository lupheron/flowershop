"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/Modal";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";

interface User {
  id: number;
  name: string | null;
  username: string;
  role: string | null;
  createdAt: Date | null;
}

interface UsersViewProps {
  users: User[];
}

export function UsersView({ users }: UsersViewProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<User | null>(null);
  const [form, setForm] = useState({
    name: "",
    username: "",
    password: "",
    role: "Seller",
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name || form.username,
          username: form.username,
          password: form.password,
          role: form.role,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed");
      }
      setAddOpen(false);
      setForm({ name: "", username: "", password: "", role: "Seller" });
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setLoading(false);
    }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setLoading(true);
    try {
      const body: { name?: string; username?: string; password?: string; role?: string } = {
        name: form.name,
        username: form.username,
        role: form.role,
      };
      if (form.password) body.password = form.password;
      const res = await fetch(`/api/users/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed");
      }
      setEditOpen(false);
      setSelected(null);
      setForm({ name: "", username: "", password: "", role: "Seller" });
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update user");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!selected) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${selected.id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed");
      }
      setDeleteOpen(false);
      setSelected(null);
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete user");
    } finally {
      setLoading(false);
    }
  }

  function openEdit(user: User) {
    setSelected(user);
    setForm({
      name: user.name ?? "",
      username: user.username,
      password: "",
      role: user.role ?? "Seller",
    });
    setEditOpen(true);
  }

  function openDelete(user: User) {
    setSelected(user);
    setDeleteOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setAddOpen(true)}>Add User</Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#2a302c]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2a302c] bg-[#141816]">
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Name</th>
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Username</th>
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Role</th>
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="border-b border-[#2a302c]/50 hover:bg-[#141816]"
              >
                <td className="px-4 py-3 text-white">{user.name ?? "—"}</td>
                <td className="px-4 py-3 text-white">{user.username}</td>
                <td className="px-4 py-3 text-white">{user.role ?? "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEdit(user)}>
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => openDelete(user)}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add User"
        footer={
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="add-user-form" disabled={loading}>
              {loading ? "Creating..." : "Create"}
            </Button>
          </div>
        }
      >
        <form id="add-user-form" onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Name</label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Display name"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Username</label>
            <Input
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              placeholder="Login username"
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Password</label>
            <Input
              type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Password"
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Role</label>
            <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Seller">Seller</SelectItem>
                <SelectItem value="Florist">Florist</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </form>
      </Modal>

      <Modal
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit User"
        footer={
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="edit-user-form" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </Button>
          </div>
        }
      >
        <form id="edit-user-form" onSubmit={handleEdit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Name</label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Username</label>
            <Input
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              New Password (leave blank to keep current)
            </label>
            <Input
              type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Role</label>
            <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Seller">Seller</SelectItem>
                <SelectItem value="Florist">Florist</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </form>
      </Modal>

      <Modal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete User"
        footer={
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={loading}>
              {loading ? "Deleting..." : "Delete"}
            </Button>
          </div>
        }
      >
        <p>
          Delete user &quot;{selected?.username}&quot;? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
