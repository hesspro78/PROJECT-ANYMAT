import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TabsContent, Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Users, 
  GraduationCap, 
  UserCheck, 
  UserX, 
  Clock, 
  Search, 
  Filter,
  Download,
  RefreshCw,
  Calendar
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { format, startOfDay, endOfDay, isToday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from '@/components/ui/use-toast';

const AdminAttendanceListsTab = () => {
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [refreshing, setRefreshing] = useState(false);

  // Récupération de tous les utilisateurs avec leurs rôles
  const fetchAllUsers = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, username, avatar_url, role, department')
        .order('full_name', { ascending: true });
      
      if (error) throw error;
      
      // Si aucun rôle n'est défini, on assigne 'student' par défaut
      // Filtrer les utilisateurs invalides et nettoyer les données
      const usersWithRoles = data
        .filter(user =>
          // Exclure les utilisateurs sans nom valide
          user &&
          (user.full_name || user.username) &&
          user.full_name !== 'Nouvel utilisateur' &&
          user.username !== 'nouvel.utilisateur'
        )
        .map(user => ({
          ...user,
          role: user.role || 'student', // Rôle par défaut = student
          full_name: user.full_name && user.full_name !== 'Nouvel utilisateur' ? user.full_name : user.username,
          department: user.department && user.department !== 'Non défini' ? user.department : null
        }));

      setAllUsers(usersWithRoles);
    } catch (err) {
      console.error("Error fetching users:", err);
      toast({
        title: "Erreur",
        description: "Impossible de charger les utilisateurs",
        variant: "destructive"
      });
    }
  }, []);

  // Récupération des pointages du jour sélectionné
  const fetchTodayAttendance = useCallback(async () => {
    if (!supabase) return;
    try {
      const startDate = startOfDay(new Date(selectedDate));
      const endDate = endOfDay(new Date(selectedDate));

      const { data, error } = await supabase
        .from('time_records')
        .select(`
          id,
          user_id,
          clock_in,
          clock_out,
          date,
          profiles (
            id,
            full_name,
            username,
            avatar_url,
            role
          )
        `)
        .not('clock_in', 'is', null)
        .gte('clock_in', startDate.toISOString())
        .lte('clock_in', endDate.toISOString())
        .order('clock_in', { ascending: false });

      if (error) throw error;

      // Ajouter un rôle par défaut pour les profils sans rôle
      const attendanceWithDefaultRoles = (data || []).map(record => ({
        ...record,
        profiles: {
          ...record.profiles,
          role: record.profiles?.role || 'student'
        }
      }));

      setTodayAttendance(attendanceWithDefaultRoles);
    } catch (err) {
      console.error("Error fetching today's attendance:", err);
      toast({
        title: "Erreur",
        description: "Impossible de charger les pointages du jour",
        variant: "destructive"
      });
    }
  }, [selectedDate]);

  // Chargement initial des données
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchAllUsers(), fetchTodayAttendance()]);
      setLoading(false);
    };
    loadData();
  }, [fetchAllUsers, fetchTodayAttendance]);

  // Fonction de rafraîchissement
  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchAllUsers(), fetchTodayAttendance()]);
    setRefreshing(false);
    toast({
      title: "Données actualisées",
      description: "Les listes de présence ont été mises à jour"
    });
  };

  // Séparation des utilisateurs par rôle
  const staffUsers = allUsers.filter(user =>
    user.role === 'staff' ||
    user.role === 'admin' ||
    user.role === 'employee'
  );
  const studentUsers = allUsers.filter(user =>
    user.role === 'student' ||
    !user.role ||
    user.role === null ||
    user.role === undefined
  );

  // IDs des utilisateurs qui ont pointé aujourd'hui
  const presentUserIds = todayAttendance.map(record => record.user_id);

  // Utilisateurs présents et absents par rôle
  const presentStaff = staffUsers.filter(user => presentUserIds.includes(user.id));
  const absentStaff = staffUsers.filter(user => !presentUserIds.includes(user.id));
  const presentStudents = studentUsers.filter(user => presentUserIds.includes(user.id));
  const absentStudents = studentUsers.filter(user => !presentUserIds.includes(user.id));

  // Filtrage par terme de recherche
  const filterUsers = (users) => {
    if (!searchTerm) return users;
    return users.filter(user => 
      (user.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.username || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Composant pour afficher un utilisateur
  const UserItem = ({ user, isPresent, attendanceRecord = null }) => {
    const clockInTime = attendanceRecord?.clock_in ? new Date(attendanceRecord.clock_in) : null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex items-center justify-between p-4 rounded-lg backdrop-blur-sm border border-white/10 transition-all duration-300 hover:shadow-lg ${
          isPresent
            ? 'bg-green-500/10 hover:bg-green-500/20 shadow-md hover:border-green-400/30'
            : 'bg-red-500/10 hover:bg-red-500/20 shadow-md hover:border-red-400/30'
        }`}
        style={{
          boxShadow: isPresent
            ? '0 4px 20px rgba(34, 197, 94, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
            : '0 4px 20px rgba(239, 68, 68, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
        }}
      >
        <div className="flex items-center space-x-4">
          <Avatar className="h-12 w-12 border-2 border-white/20 shadow-lg">
            <AvatarImage src={user.avatar_url} alt={user.full_name} />
            <AvatarFallback className={`text-white font-semibold ${
              isPresent ? 'bg-gradient-to-br from-green-500 to-green-600' : 'bg-gradient-to-br from-red-500 to-red-600'
            }`}>
              {(user.full_name || user.username || 'U').charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-foreground text-base mb-1">
              {user.full_name && user.full_name !== 'Nouvel utilisateur'
                ? user.full_name
                : user.username || 'Utilisateur'
              }
            </p>
            <p className="text-sm text-muted-foreground">
              {user.department && user.department !== 'Non défini'
                ? user.department
                : 'Aucun département'
              }
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {isPresent && clockInTime && (
            <Badge
              variant="outline"
              className={`text-xs border-green-400/50 bg-green-500/20 text-green-200 hover:bg-green-500/30`}
            >
              <Clock className="h-3 w-3 mr-1" />
              {format(clockInTime, 'HH:mm')}
            </Badge>
          )}
          <div className={`p-2 rounded-full ${
            isPresent ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
          }`}>
            {isPresent ? (
              <UserCheck className="h-5 w-5" />
            ) : (
              <UserX className="h-5 w-5" />
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  // Composant pour une section (présents/absents)
  const AttendanceSection = ({ title, users, isPresent, icon, count }) => (
    <Card className="glass-effect border-gradient shadow-xl">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between text-xl font-bold">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${
              isPresent ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {icon}
            </div>
            <span className="text-gradient">{title}</span>
          </div>
          <Badge
            variant={isPresent ? "default" : "destructive"}
            className={`text-base px-3 py-1 font-semibold ${
              isPresent
                ? 'bg-green-500/20 text-green-400 border-green-400/50 hover:bg-green-500/30'
                : 'bg-red-500/20 text-red-400 border-red-400/50 hover:bg-red-500/30'
            }`}
          >
            {count}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-primary/50 scrollbar-track-transparent">
        {users.length === 0 ? (
          <div className="text-center py-8">
            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
              isPresent ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'
            }`}>
              {isPresent ? <UserX className="h-8 w-8" /> : <UserCheck className="h-8 w-8" />}
            </div>
            <p className="text-muted-foreground font-medium">
              {isPresent ? 'Aucune présence enregistrée' : 'Tout le monde est présent ! 🎉'}
            </p>
          </div>
        ) : (
          users.map(user => {
            const attendanceRecord = todayAttendance.find(record => record.user_id === user.id);
            return (
              <UserItem
                key={user.id}
                user={user}
                isPresent={isPresent}
                attendanceRecord={attendanceRecord}
              />
            );
          })
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <TabsContent value="attendance-lists" className="space-y-6">
        <div className="flex justify-center items-center min-h-[400px]">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
        </div>
      </TabsContent>
    );
  }

  return (
    <TabsContent value="attendance-lists" className="space-y-6">
      {/* En-tête avec contrôles */}
      <Card className="glass-effect border-gradient">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <CardTitle className="flex items-center space-x-2 text-xl">
                <Calendar className="h-6 w-6 text-primary" />
                <span>Listes de Présence</span>
              </CardTitle>
              <p className="text-muted-foreground mt-1">
                Gestion des présences Staff et Étudiants pour le {format(new Date(selectedDate), 'dd MMMM yyyy', { locale: fr })}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-auto"
              />
              <Button 
                onClick={handleRefresh} 
                variant="outline" 
                size="sm"
                disabled={refreshing}
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
          <div className="flex items-center space-x-4 mt-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher une personne..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="glass-effect border-gradient shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-blue-400 mb-2">Staff Présent</p>
                <p className="text-3xl font-bold text-gradient">{presentStaff.length}</p>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-xl">
                <Users className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="glass-effect border-gradient shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-red-400 mb-2">Staff Absent</p>
                <p className="text-3xl font-bold text-gradient">{absentStaff.length}</p>
              </div>
              <div className="p-3 bg-red-500/20 rounded-xl">
                <UserX className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="glass-effect border-gradient shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-green-400 mb-2">Étudiants Présents</p>
                <p className="text-3xl font-bold text-gradient">{presentStudents.length}</p>
              </div>
              <div className="p-3 bg-green-500/20 rounded-xl">
                <GraduationCap className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="glass-effect border-gradient shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-orange-400 mb-2">Étudiants Absents</p>
                <p className="text-3xl font-bold text-gradient">{absentStudents.length}</p>
              </div>
              <div className="p-3 bg-orange-500/20 rounded-xl">
                <UserX className="h-8 w-8 text-orange-400" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Onglets Staff / Étudiants */}
      <Tabs defaultValue="staff" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="staff" className="flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>Staff de l'École ({staffUsers.length})</span>
          </TabsTrigger>
          <TabsTrigger value="students" className="flex items-center space-x-2">
            <GraduationCap className="h-4 w-4" />
            <span>Étudiants ({studentUsers.length})</span>
          </TabsTrigger>
        </TabsList>

        {/* Section Staff */}
        <TabsContent value="staff" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AttendanceSection
              title="Présents"
              users={filterUsers(presentStaff)}
              isPresent={true}
              icon={<UserCheck className="h-5 w-5 text-green-600" />}
              count={filterUsers(presentStaff).length}
            />
            <AttendanceSection
              title="Absents"
              users={filterUsers(absentStaff)}
              isPresent={false}
              icon={<UserX className="h-5 w-5 text-red-600" />}
              count={filterUsers(absentStaff).length}
            />
          </div>
        </TabsContent>

        {/* Section Étudiants */}
        <TabsContent value="students" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AttendanceSection
              title="Présents"
              users={filterUsers(presentStudents)}
              isPresent={true}
              icon={<UserCheck className="h-5 w-5 text-green-600" />}
              count={filterUsers(presentStudents).length}
            />
            <AttendanceSection
              title="Absents"
              users={filterUsers(absentStudents)}
              isPresent={false}
              icon={<UserX className="h-5 w-5 text-red-600" />}
              count={filterUsers(absentStudents).length}
            />
          </div>
        </TabsContent>
      </Tabs>
    </TabsContent>
  );
};

export default AdminAttendanceListsTab;
