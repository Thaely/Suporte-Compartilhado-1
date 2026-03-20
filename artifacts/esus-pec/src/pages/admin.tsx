import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, Plus, Trash2, ShieldCheck, Eye, X, Lock } from "lucide-react";
import { Card, Button, Input, Label, Badge } from "@/components/ui";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";

interface UserEntry {
  id: number;
  name: string;
  role: "admin" | "viewer";
  createdAt: string;
}

export default function AdminPage() {
  const { token, user: currentUser } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<UserEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", password: "", role: "viewer" as "admin" | "viewer" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users", { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setUsers(await res.json());
    } catch {}
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erro ao criar usuário");
      }
      toast({ title: "Usuário criado!", description: `${form.name} adicionado com sucesso.` });
      setForm({ name: "", password: "", role: "viewer" });
      setShowForm(false);
      fetchUsers();
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    } finally { setIsSubmitting(false); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Excluir o usuário "${name}"?`)) return;
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Erro ao excluir");
      toast({ title: "Usuário removido", description: `${name} foi removido.` });
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch {
      toast({ title: "Erro", description: "Não foi possível excluir.", variant: "destructive" });
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold text-foreground">Gerenciar Usuários</h2>
          <p className="text-muted-foreground mt-1">Cadastre e gerencie o acesso ao sistema</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
          {showForm ? "Cancelar" : "Novo Usuário"}
        </Button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" /> Novo Usuário
            </h3>
            <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label>Nome de usuário</Label>
                <Input
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex: maria.silva"
                  required
                />
              </div>
              <div>
                <Label>Senha</Label>
                <Input
                  type="password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Senha de acesso"
                  required
                />
              </div>
              <div>
                <Label>Perfil</Label>
                <select
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value as "admin" | "viewer" })}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-white/50 text-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                >
                  <option value="viewer">👁️ Visualizador</option>
                  <option value="admin">✍️ Administrador</option>
                </select>
              </div>
              <div className="sm:col-span-3 flex justify-end">
                <Button type="submit" isLoading={isSubmitting}>
                  Salvar Usuário
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      <Card className="overflow-hidden">
        <div className="p-6 border-b border-border flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-bold">Usuários Cadastrados</h3>
          <span className="ml-auto text-sm text-muted-foreground">{users.length} usuário(s)</span>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Carregando...</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">Nenhum usuário cadastrado.</div>
        ) : (
          <div className="divide-y divide-border">
            {users.map(u => (
              <div key={u.id} className="flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${u.role === "admin" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {u.role === "admin" ? <ShieldCheck className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{u.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(u.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${u.role === "admin" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {u.role === "admin" ? "Administrador" : "Visualizador"}
                  </span>
                  {u.id !== currentUser?.id && (
                    <button
                      onClick={() => handleDelete(u.id, u.name)}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6 border border-amber-200 bg-amber-50/50">
        <div className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-amber-800">Como compartilhar o sistema</p>
            <p className="text-sm text-amber-700 mt-1">
              Crie um usuário com perfil <strong>Visualizador</strong> e compartilhe o login e senha com a pessoa.
              Visualizadores podem ver os dashboards mas não podem registrar ou excluir atendimentos.
              Administradores têm acesso completo ao sistema.
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
