import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Hash, Users, MessageCircle } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Button from '../../../components/Button';
import PostCard, { type Post } from '../../../components/PostCard';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import type { RootStackParamList } from '../../../navigation/types';
type Props = NativeStackScreenProps<RootStackParamList, 'CommunityDetails'>;
export default function CommunityDetailsScreen({ route, navigation }: Props) {
  const { colors } = useTheme();
  const [joined, setJoined] = useState(false);
  const [membershipRole, setMembershipRole] = useState<'owner' | 'moderator' | 'member' | null>(null);
  const [memberCount, setMemberCount] = useState(0);
  const [tab, setTab] = useState<'Posts' | 'Channels' | 'Members'>('Posts');
  const [posts, setPosts] = useState<Post[]>([]);
  const [members, setMembers] = useState<{ user_id: string; display_name: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const { communityId, communityName } = route.params;
  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const [membership, memberRows, postRows] = await Promise.all([
      supabase.from('community_members').select('role').eq('community_id', communityId).eq('user_id', user.id).maybeSingle(),
      supabase.from('community_members').select('user_id').eq('community_id', communityId),
      supabase.from('posts').select('*').eq('community_id', communityId).order('created_at', { ascending: false }).limit(30),
    ]);
    if (postRows.error) Alert.alert('Unable to load community posts', postRows.error.message);
    setJoined(Boolean(membership.data));
    setMembershipRole((membership.data?.role as 'owner' | 'moderator' | 'member' | undefined) ?? null);
    setMemberCount(memberRows.data?.length ?? 0);
    const rows = postRows.data ?? [];
    const authorIds = [...new Set(rows.map((post) => post.author_id))];
    const postIds = rows.map((post) => post.id);
    const [profilesResult, likesResult, commentsResult, myLikesResult] = await Promise.all([
      authorIds.length ? supabase.from('profiles').select('id,display_name,avatar_url').in('id', authorIds) : Promise.resolve({ data: [], error: null }),
      postIds.length ? supabase.from('post_likes').select('post_id').in('post_id', postIds) : Promise.resolve({ data: [], error: null }),
      postIds.length ? supabase.from('comments').select('post_id').in('post_id', postIds) : Promise.resolve({ data: [], error: null }),
      postIds.length ? supabase.from('post_likes').select('post_id').eq('user_id', user.id).in('post_id', postIds) : Promise.resolve({ data: [], error: null }),
    ]);
    const profiles = new Map((profilesResult.data ?? []).map((profile) => [profile.id, profile]));
    const countByPost = (items: { post_id: string }[]) => {
      const counts = new Map<string, number>();
      items.forEach((item) => counts.set(item.post_id, (counts.get(item.post_id) ?? 0) + 1));
      return counts;
    };
    const likeCounts = countByPost(likesResult.data ?? []);
    const commentCounts = countByPost(commentsResult.data ?? []);
    const likedIds = new Set((myLikesResult.data ?? []).map((item) => item.post_id));
    setPosts(rows.map((post) => {
      const profile = profiles.get(post.author_id);
      const images = (post as typeof post & { image_urls?: string[] | null }).image_urls;
      return {
        id: post.id, authorId: post.author_id, author: profile?.display_name ?? 'Nookly member',
        avatarUrl: profile?.avatar_url ?? null, community: communityName,
        time: new Date(post.created_at).toLocaleString(), content: post.content ?? '',
        imageUrls: images?.length ? images : post.image_url ? [post.image_url] : [],
        likes: likeCounts.get(post.id) ?? 0, comments: commentCounts.get(post.id) ?? 0,
        liked: likedIds.has(post.id),
      };
    }));
    const ids = (memberRows.data ?? []).map((item) => item.user_id);
    if (ids.length) {
      const { data: profiles } = await supabase.from('profiles').select('id,display_name').in('id', ids);
      const names = new Map((profiles ?? []).map((profile) => [profile.id, profile.display_name]));
      setMembers(ids.map((id) => ({ user_id: id, display_name: names.get(id) ?? 'Nookly member' })));
    } else setMembers([]);
    setLoading(false);
  }, [communityId, communityName]);
  useFocusEffect(useCallback(() => { setLoading(true); void load(); }, [load]));
  const toggleMembership = async () => {
    if (membershipRole === 'owner') { Alert.alert('Community owner', 'Transfer ownership before leaving this community.'); return; }
    setBusy(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setBusy(false); return; }
    const result = joined
      ? await supabase.from('community_members').delete().eq('community_id', communityId).eq('user_id', user.id)
      : await supabase.from('community_members').insert({ community_id: communityId, user_id: user.id, role: 'member' });
    setBusy(false);
    if (result.error) { Alert.alert(joined ? 'Unable to leave' : 'Unable to join', result.error.message); return; }
    await load();
  };
  return <Screen style={styles.screen}>
    <Card style={styles.hero}><Avatar name={communityName} size={64} community/><Text style={[styles.title,{color:colors.text}]}>{communityName}</Text>
      <Text style={{color:colors.textMuted,textAlign:'center'}}>A space to share ideas, learn, and connect.</Text>
      <Text style={{color:colors.textMuted,fontSize:12}}>{memberCount} members · Public community{membershipRole==='moderator'?' · Moderator':membershipRole==='owner'?' · Owner':''}</Text>
      <Button title={busy?'Please wait...':membershipRole==='owner'?'Community owner':joined?'Leave community':'Join community'} onPress={toggleMembership} disabled={busy||membershipRole==='owner'} variant={joined?'secondary':'primary'}/>
    </Card>
    <View style={styles.tabs}>{(['Posts','Channels','Members'] as const).map((item)=><Pressable key={item} onPress={()=>setTab(item)} style={[styles.tab,{borderBottomColor:tab===item?colors.primary:'transparent'}]}><Text style={{color:tab===item?colors.primary:colors.textMuted,fontWeight:'700'}}>{item}</Text></Pressable>)}</View>
    {loading?<ActivityIndicator color={colors.primary}/>:null}
    {tab==='Posts'?posts.map((post)=><PostCard key={post.id} post={post} onChanged={()=>{void load();}}/>):
      tab==='Channels'?<Pressable onPress={()=>navigation.navigate('Channels',{communityId,communityName})}><Card style={styles.link}><Hash color={colors.primary}/><View style={{flex:1}}><Text style={{color:colors.text,fontWeight:'700'}}>Browse channels</Text><Text style={{color:colors.textMuted,fontSize:12}}>Open community conversations</Text></View><MessageCircle color={colors.textMuted}/></Card></Pressable>:
      members.map((member)=><Card key={member.user_id} style={styles.link}><Users color={colors.primary}/><Text style={[styles.membersText,{color:colors.text}]}>{member.display_name}</Text></Card>)}
    {!loading&&tab==='Posts'&&posts.length===0?<Text style={{color:colors.textMuted}}>No posts in this community yet.</Text>:null}
  </Screen>;
}
const styles=StyleSheet.create({screen:{gap:14},hero:{alignItems:'center',gap:10,paddingVertical:20},title:{fontSize:21,fontWeight:'700'},tabs:{flexDirection:'row',borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:'#888'},tab:{flex:1,alignItems:'center',paddingVertical:12,borderBottomWidth:2},link:{flexDirection:'row',alignItems:'center',gap:12},membersText:{flex:1,minWidth:0,flexWrap:'wrap',lineHeight:20}});