import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Edit, Trash2, Loader2, AlertTriangle, QrCode, Users, GraduationCap, Crown } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from '@/hooks/useAuth.jsx';
import QRCode from 'qrcode.react';

const AdminUsersManagementTab = () => {
  const [users, setUsers] = useState([]);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [isQrCodeOpen, setIsQrCodeOpen] = useState(false);
  const [selectedUserForQr, setSelectedUserForQr] = useState(null);
  const [newUser, setNewUser] = useState({ 
    full_name: '', 
    email: '', 
    department: '', 
    role: 'student', 
    password: '' 
  });
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filterRole, setFilterRole] = useState('all');
  const { userProfile } = useAuth();

  const loadUsers = useCallback(async () => {
    if (!supabase) {
      setError("Client Supabase non initialisé.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('profiles')
        .select('id, full_name, username, avatar_url, role, department')
        .order('full_name', { ascending: true });

      if (filterRole !== 'all') {
        query = query.eq('role', filterRole);
      }

      const { data, error: supabaseError } = await query;

      if (supabaseError) throw supabaseError;

      // Filtrer et nettoyer les données utilisateur
      const cleanedUsers = (data || [])
        .filter(user =>
          user &&
          (user.full_name || user.username) &&
          user.full_name !== 'Nouvel utilisateur' &&
          user.username !== 'nouvel.utilisateur'
        )
        .map(user => ({
          ...user,
          full_name: user.full_name && user.full_name !== 'Nouvel utilisateur' ? user.full_name : user.username,
          department: user.department && user.department !== 'Non défini' ? user.department : null
        }));

      setUsers(cleanedUsers);
    } catch (err) {
      console.error("Error loading users:", err);
      setError("Impossible de charger la liste des utilisateurs.");
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [filterRole]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleAddUser = async () => {
    if (!supabase) {
      toast({ title: "Erreur", description: "Client Supabase non configuré.", variant: "destructive" });
      return;
    }

    // Validation des champs requis
    if (!newUser.full_name || !newUser.email || !newUser.password) {
      toast({
        title: "Champs requis",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive"
      });
      return;
    }

    if (newUser.full_name === 'Nouvel utilisateur' || newUser.full_name.trim() === '') {
      toast({
        title: "Nom invalide",
        description: "Veuillez saisir un nom valide.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: newUser.email,
      password: newUser.password,
      options: {
        data: { 
          full_name: newUser.full_name,
          department: newUser.department,
          username: newUser.email,
          role: newUser.role
        }
      }
    });

    if (signUpError) {
      toast({ title: "Erreur d'inscription", description: signUpError.message, variant: "destructive" });
      setLoading(false);
      return;
    }
    
    if (signUpData.user) {
      // Mettre à jour le rôle dans la table profiles après la création
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ role: newUser.role })
        .eq('id', signUpData.user.id);

      if (updateError) {
        console.error("Error updating role:", updateError);
      }

      setNewUser({ full_name: '', email: '', department: '', role: 'student', password: '' });
      setIsAddUserOpen(false);
      await loadUsers();
      toast({ 
        title: "Utilisateur ajouté", 
        description: `L'utilisateur a été ajouté avec le rôle ${getRoleLabel(newUser.role)}. Un email de confirmation a été envoyé.` 
      });
    } else {
      toast({ title: "Erreur", description: "Aucun utilisateur retourné après l'inscription.", variant: "destructive" });
    }
    setLoading(false);
  };
  
  const handleEditUser = async () => {
    if (!editingUser || !supabase) return;
    setLoading(true);
    
    const { error } = await supabase
      .from('profiles')
      .update({ 
        full_name: editingUser.full_name, 
        department: editingUser.department,
        role: editingUser.role
      })
      .eq('id', editingUser.id);

    if (error) {
      toast({ title: "Erreur de mise à jour", description: error.message, variant: "destructive" });
    } else {
      setEditingUser(null);
      setIsEditUserOpen(false);
      await loadUsers();
      toast({ title: "Utilisateur modifié", description: "Les informations de l'utilisateur ont été mises à jour." });
    }
    setLoading(false);
  };
  
  const openEditModal = (user) => {
    setEditingUser({...user});
    setIsEditUserOpen(true);
  };

  const openQrCodeModal = (user) => {
    setSelectedUserForQr(user);
    setIsQrCodeOpen(true);
  };

  const handleDeleteUser = async (userId) => {
    if (!supabase || userProfile?.role !== 'admin') {
      toast({ title: "Action non autorisée", description: "Vous n'avez pas les droits pour supprimer un utilisateur.", variant: "destructive" });
      return;
    }
    
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est IRREVERSIBLE et supprimera l'utilisateur ainsi que toutes ses données associées (pointages, congés, etc.).")) {
        return;
    }

    setLoading(true);
    
    try {
      const { error: functionError } = await supabase.functions.invoke('delete-user', {
        body: { userId },
      });

      if (functionError) throw functionError;

      toast({ title: "Utilisateur supprimé", description: "L'utilisateur a été supprimé avec succès." });
      await loadUsers();

    } catch (err) {
      console.error("Error deleting user:", err);
      toast({ title: "Erreur de suppression", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin': return 'Administrateur';
      case 'staff': return 'Staff';
      case 'student': return 'Étudiant';
      case 'employee': return 'Employé';
      default: return 'Non défini';
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return <Crown className="h-4 w-4" />;
      case 'staff': return <Users className="h-4 w-4" />;
      case 'student': return <GraduationCap className="h-4 w-4" />;
      case 'employee': return <Users className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const getRoleBadgeVariant = (role) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'staff': return 'default';
      case 'student': return 'secondary';
      case 'employee': return 'outline';
      default: return 'outline';
    }
  };

  if (error && users.length === 0) {
    return (
      <TabsContent value="users" className="space-y-6">
        <Card className="glass-effect border-destructive">
          <CardHeader><CardTitle className="text-destructive flex items-center"><AlertTriangle className="mr-2 h-5 w-5" />Erreur de chargement</CardTitle></CardHeader>
          <CardContent><p>{error}</p><Button onClick={loadUsers} className="mt-4">Réessayer</Button></CardContent>
        </Card>
      </TabsContent>
    );
  }

  return (
    <TabsContent value="users" className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-3xl font-bold text-gradient mb-2">Gestion des Utilisateurs</h2>
          <p className="text-muted-foreground">Gérer tous les utilisateurs et leurs rôles</p>
        </div>
        <div className="flex items-center space-x-3">
          <Select value={filterRole} onValueChange={setFilterRole}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filtrer par rôle" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les rôles</SelectItem>
              <SelectItem value="admin">Administrateurs</SelectItem>
              <SelectItem value="staff">Staff</SelectItem>
              <SelectItem value="student">Étudiants</SelectItem>
              <SelectItem value="employee">Employés</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-button hover:shadow-primary-glow">
                <UserPlus className="mr-2 h-5 w-5" />
                Ajouter un Utilisateur
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-dialog sm:max-w-[480px]">
              <DialogHeader>
                <DialogTitle className="text-2xl">Ajouter un Nouvel Utilisateur</DialogTitle>
                <DialogDescription>Remplissez les informations ci-dessous.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="add-full_name">Nom complet</Label>
                  <Input 
                    id="add-full_name" 
                    value={newUser.full_name} 
                    onChange={(e) => setNewUser({...newUser, full_name: e.target.value})} 
                    placeholder="Jean Dupont" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-email">Email</Label>
                  <Input 
                    id="add-email" 
                    type="email" 
                    value={newUser.email} 
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})} 
                    placeholder="jean.dupont@exemple.com" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-role">Rôle</Label>
                  <Select value={newUser.role} onValueChange={(value) => setNewUser({...newUser, role: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Étudiant</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="employee">Employé</SelectItem>
                      {userProfile?.role === 'admin' && (
                        <SelectItem value="admin">Administrateur</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-department">Département/Classe</Label>
                  <Input 
                    id="add-department" 
                    value={newUser.department} 
                    onChange={(e) => setNewUser({...newUser, department: e.target.value})} 
                    placeholder="Informatique / 3ème année..." 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-password">Mot de passe (temporaire)</Label>
                  <Input 
                    id="add-password" 
                    type="password" 
                    value={newUser.password} 
                    onChange={(e) => setNewUser({...newUser, password: e.target.value})} 
                    placeholder="Minimum 6 caractères" 
                  />
                </div>
                <DialogClose asChild>
                  <Button onClick={handleAddUser} className="w-full gradient-button" disabled={loading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                    Ajouter l'Utilisateur
                  </Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading && users.length === 0 && (
         <div className="flex justify-center items-center min-h-[200px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
         </div>
      )}

      <Card className="glass-effect border-gradient shadow-xl">
        <CardContent className="p-4 md:p-6">
          {users.length === 0 && !loading ? (
            <p className="text-muted-foreground text-center py-8">Aucun utilisateur trouvé.</p>
          ) : (
            <div className="space-y-4">
              {users.map((user) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-card/60 backdrop-blur-sm rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 border border-white/10"
                >
                  <div className="flex items-center space-x-4 mb-3 sm:mb-0">
                    <Avatar className="h-12 w-12 border-2 border-primary/50">
                       <AvatarImage src={user.avatar_url || undefined} alt={user.full_name || user.username} />
                       <AvatarFallback className="gradient-purple text-white text-lg">
                         {user.full_name ? user.full_name.charAt(0).toUpperCase() : (user.username ? user.username.charAt(0).toUpperCase() : '?')}
                       </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-lg text-foreground">{user.full_name || user.username}</h3>
                        <Badge variant={getRoleBadgeVariant(user.role)} className="flex items-center space-x-1">
                          {getRoleIcon(user.role)}
                          <span>{getRoleLabel(user.role)}</span>
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{user.username}</p>
                      <p className="text-xs text-muted-foreground">{user.department || 'Non défini'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="icon" onClick={() => openQrCodeModal(user)} className="hover:text-green-500 border-green-500/50 hover:border-green-500">
                      <QrCode className="h-5 w-5" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => openEditModal(user)} className="hover:text-primary border-primary/50 hover:border-primary">
                      <Edit className="h-5 w-5" />
                    </Button>
                    {userProfile?.role === 'admin' && user.id !== userProfile?.id && (
                      <Button variant="outline" size="icon" onClick={() => handleDeleteUser(user.id)} className="text-destructive hover:text-red-700 border-destructive/50 hover:border-destructive">
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {editingUser && (
        <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
          <DialogContent className="glass-dialog sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle className="text-2xl">Modifier l'Utilisateur</DialogTitle>
              <DialogDescription>Mettez à jour les informations.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-full_name">Nom complet</Label>
                <Input 
                  id="edit-full_name" 
                  value={editingUser.full_name || ''} 
                  onChange={(e) => setEditingUser({...editingUser, full_name: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-username">Nom d'utilisateur</Label>
                <Input id="edit-username" value={editingUser.username || ''} disabled placeholder="Non modifiable" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role">Rôle</Label>
                <Select 
                  value={editingUser.role || 'student'} 
                  onValueChange={(value) => setEditingUser({...editingUser, role: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Étudiant</SelectItem>
                    <SelectItem value="staff">Staff</SelectItem>
                    <SelectItem value="employee">Employé</SelectItem>
                    {userProfile?.role === 'admin' && (
                      <SelectItem value="admin">Administrateur</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-department">Département/Classe</Label>
                <Input 
                  id="edit-department" 
                  value={editingUser.department || ''} 
                  onChange={(e) => setEditingUser({...editingUser, department: e.target.value})} 
                />
              </div>
              <DialogClose asChild>
                <Button onClick={handleEditUser} className="w-full gradient-button" disabled={loading}>
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Edit className="mr-2 h-4 w-4" />}
                  Enregistrer
                </Button>
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {selectedUserForQr && (
        <Dialog open={isQrCodeOpen} onOpenChange={setIsQrCodeOpen}>
          <DialogContent className="glass-dialog sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl">QR Code pour {selectedUserForQr.full_name}</DialogTitle>
              <DialogDescription>Cette personne peut scanner ce code pour pointer.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center justify-center p-8">
              <div className="p-4 bg-white rounded-lg">
                <QRCode value={selectedUserForQr.id} size={256} />
              </div>
              <p className="mt-4 text-muted-foreground">ID: {selectedUserForQr.id}</p>
              <Badge variant={getRoleBadgeVariant(selectedUserForQr.role)} className="mt-2">
                {getRoleLabel(selectedUserForQr.role)}
              </Badge>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </TabsContent>
  );
};

export default AdminUsersManagementTab;
