import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { Bell, Search } from 'lucide-react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import Screen from '../../../components/Screen';
import PostCard, { type Post } from '../../../components/PostCard';
import Avatar from '../../../components/Avatar';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';

export default function HomeScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  const loadPosts = useCallback(async () => {
    setError('');
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error: postError } = await supabase.from('posts').select('*').order('created_at', { ascending: false }).limit(50);
    if (postError) { setError(postError.message); setLoading(false); return; }
    const rows = data ?? [];
    const authorIds = [...new Set(rows.map((post) => post.author_id))];
    const communityIds = [...new Set(rows.map((post) => post.community_id).filter((id): id is string => Boolean(id)))];
    const postIds = rows.map((post) => post.id);
    const [profilesResult, communitiesResult, likesResult, commentsResult, myLikesResult] = await Promise.all([
      authorIds.length ? supabase.from('profiles').select('id,display_name').in('id', authorIds) : Promise.resolve({ data: [], error: null }),
      communityIds.length ? supabase.from('communities').select('id,name').in('id', communityIds) : Promise.resolve({ data: [], error: null }),
      postIds.length ? supabase.from('post_likes').select('post_id').in('post_id', postIds) : Promise.resolve({ data: [], error: null }),
      postIds.length ? supabase.from('comments').select('post_id').in('post_id', postIds) : Promise.resolve({ data: [], error: null }),
      user && postIds.length ? supabase.from('post_likes').select('post_id').eq('user_id', user.id).in('post_id', postIds) : Promise.resolve({ data: [], error: null }),
    ]);
    const profiles = new Map((profilesResult.data ?? []).map((item) => [item.id, item.display_name]));
    const communities = new Map((communitiesResult.data ?? []).map((item) => [item.id, item.name]));
    const likedIds = new Set((myLikesResult.data ?? []).map((item) => item.post_id));
    const likeCounts = new Map<string, number>();
    const commentCounts = new Map<string, number>();
    (likesResult.data ?? []).forEach((item) => likeCounts.set(item.post_id, (likeCounts.get(item.post_id) ?? 0) + 1));
    (commentsResult.data ?? []).forEach((item) => commentCounts.set(item.post_id, (commentCounts.get(item.post_id) ?? 0) + 1));
    setPosts(rows.map((post) => ({ id:post.id, author:profiles.get(post.author_id) ?? 'Nookly member', community:post.community_id ? communities.get(post.community_id) ?? 'Community' : 'Everyone', time:new Date(post.created_at).toLocaleString(), content:post.content ?? '', likes:likeCounts.get(post.id) ?? 0, comments:commentCounts.get(post.id) ?? 0, liked:likedIds.has(post.id) })));
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); void loadPosts(); }, [loadPosts]));

  useEffect(() => {
    let active = true;
    let channel: ReturnType<typeof supabase.channel> | undefined;
    const refreshUnread = async () => {
      const { count } = await supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('is_read', false);
      if (active) setUnreadCount(count ?? 0);
    };
    void refreshUnread();
    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (!active || !user) return;
      channel = supabase.channel(`user:${user.id}`, { config: { private: true } })
        .on('broadcast', { event: 'INSERT' }, () => { void refreshUnread(); })
        .subscribe();
    });
    return () => { active = false; if (channel) void supabase.removeChannel(channel); };
  }, []);

  return <Screen style={styles.screen}>
    <View style={styles.top}><View><Text style={[styles.eyebrow,{color:colors.textMuted}]}>YOUR COMMUNITY SPACE</Text><Text style={[styles.heading,{color:colors.text}]}>Your feed</Text></View><View style={styles.topActions}><Pressable onPress={()=>navigation.navigate('Search')} hitSlop={10}><Search color={colors.text}/></Pressable><Pressable onPress={()=>navigation.navigate('Notifications')} hitSlop={10} style={{ position:'relative' }}><Bell color={colors.text}/>{unreadCount>0?<View style={{position:'absolute',right:-6,top:-6,minWidth:16,height:16,borderRadius:8,backgroundColor:colors.error,alignItems:'center',justifyContent:'center',paddingHorizontal:3}}><Text style={{color:'#fff',fontSize:9,fontWeight:'700'}}>{unreadCount>99?'99+':unreadCount}</Text></View>:null}</Pressable><Avatar name="Nookly" size={36}/></View></View>
    {loading && posts.length===0 ? <ActivityIndicator color={colors.primary} style={{marginTop:30}}/> : error ? <Text style={{color:colors.error}}>{error}</Text> : null}
    <FlatList data={posts} keyExtractor={(item)=>item.id} renderItem={({item})=><PostCard post={item}/>} ItemSeparatorComponent={()=><View style={{height:12}}/>} ListEmptyComponent={!loading ? <Text style={{color:colors.textMuted,textAlign:'center',marginTop:30}}>No posts yet. Be the first to share something.</Text> : undefined} showsVerticalScrollIndicator={false} contentContainerStyle={styles.list} onRefresh={loadPosts} refreshing={loading}/>
  </Screen>;
}
const styles=StyleSheet.create({screen:{paddingHorizontal:16,paddingTop:12,paddingBottom:0},top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:18},eyebrow:{fontSize:10,fontWeight:'700',letterSpacing:1},heading:{fontSize:23,fontWeight:'700',marginTop:3},topActions:{flexDirection:'row',alignItems:'center',gap:13},list:{paddingBottom:24}});
