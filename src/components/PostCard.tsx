import { useEffect, useState } from 'react';
import { Alert, Image, Modal, Pressable, StyleSheet, Text, TextInput, View, FlatList } from 'react-native';
import { Heart, MessageCircle, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Avatar from './Avatar';
import Card from './Card';
import { useTheme } from '../theme';
import { supabase } from '../services/supabase';
import type { RootStackParamList } from '../navigation/types';

export type Post = { id: string; authorId?: string; author: string; avatarUrl?: string | null; community: string; time: string; content: string; imageUrls?: string[]; likes: number; comments: number; liked?: boolean };
export default function PostCard({ post, onChanged }: { post: Post; onChanged?: () => void }) {
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [liked, setLiked] = useState(Boolean(post.liked));
  const [likes, setLikes] = useState(post.likes);
  const [comments, setComments] = useState(post.comments);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentRows, setCommentRows] = useState<{id:string;content:string;author:string}[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setLiked(Boolean(post.liked)); setLikes(post.likes); setComments(post.comments); }, [post.liked, post.likes, post.comments]);
  const toggleLike = async () => {
    if (busy) return;
    setBusy(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setBusy(false); return; }
    const result = liked
      ? await supabase.from('post_likes').delete().eq('post_id', post.id).eq('user_id', user.id)
      : await supabase.from('post_likes').upsert({ post_id: post.id, user_id: user.id }, { onConflict: 'post_id,user_id', ignoreDuplicates: true });
    if (result.error) Alert.alert(liked ? 'Unable to unlike post' : 'Unable to like post', result.error.message);
    else { setLiked(!liked); setLikes((n) => Math.max(0, n + (liked ? -1 : 1))); onChanged?.(); }
    setBusy(false);
  };
  const loadComments = async () => {
    const { data, error } = await supabase.from('comments').select('id,content,author_id').eq('post_id', post.id).order('created_at', { ascending: true });
    if (error) { Alert.alert('Unable to load comments', error.message); return; }
    const ids = [...new Set((data ?? []).map((row) => row.author_id))];
    const { data: profiles } = ids.length ? await supabase.from('profiles').select('id,display_name').in('id', ids) : { data: [] };
    const names = new Map((profiles ?? []).map((p) => [p.id, p.display_name]));
    setCommentRows((data ?? []).map((row) => ({ id: row.id, content: row.content, author: names.get(row.author_id) ?? 'Member' })));
    setComments(data?.length ?? 0);
  };
  const openComments = async () => { setShowComments(true); await loadComments(); };
  const sendComment = async () => {
    const content = commentText.trim();
    if (!content || busy) return;
    setBusy(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setBusy(false); return; }
    const { error } = await supabase.from('comments').insert({ post_id: post.id, author_id: user.id, content });
    setBusy(false);
    if (error) { Alert.alert('Comment failed', error.message); return; }
    setCommentText('');
    await loadComments();
    onChanged?.();
  };
  return <>
    <Card style={styles.card}>
      <View style={styles.header}>
        <Pressable onPress={() => post.authorId && navigation.navigate('UserProfile', { userId: post.authorId })}><Avatar name={post.author} imageUrl={post.avatarUrl} size={42} /></Pressable>
        <View style={styles.author}>
          <Pressable onPress={() => post.authorId && navigation.navigate('UserProfile', { userId: post.authorId })}><Text style={[styles.name, { color: colors.text }]}>{post.author}</Text></Pressable>
          <Text style={[styles.meta, { color: colors.textMuted }]}>{post.community} · {post.time}</Text>
        </View>
      </View>
      {post.content ? <Text style={[styles.content, { color: colors.text }]}>{post.content}</Text> : null}
      {post.imageUrls?.length ? <View style={styles.images}>{post.imageUrls.slice(0,2).map((url) => <Image key={url} source={{uri:url}} style={[styles.postImage, {width:post.imageUrls!.length > 1 ? '48%' : '100%'}]} resizeMode="cover" />)}</View> : null}
      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        <Pressable onPress={toggleLike} disabled={busy} style={styles.action}><Heart size={18} color={liked ? colors.primary : colors.textMuted} fill={liked ? colors.primary : 'none'} /><Text style={[styles.meta, { color: liked ? colors.primary : colors.textMuted }]}>{likes}</Text></Pressable>
        <Pressable onPress={() => { void openComments(); }} style={styles.action}><MessageCircle size={18} color={colors.textMuted} /><Text style={[styles.meta, { color: colors.textMuted }]}>{comments} comments</Text></Pressable>
      </View>
    </Card>
    <Modal visible={showComments} animationType="slide" onRequestClose={() => setShowComments(false)}>
      <View style={[styles.modal, { backgroundColor: colors.background }]}>
        <View style={styles.modalHeader}><Text style={[styles.modalTitle, { color: colors.text }]}>Comments ({comments})</Text><Pressable onPress={() => setShowComments(false)}><X color={colors.text} /></Pressable></View>
        <FlatList data={commentRows} keyExtractor={(item) => item.id} ListEmptyComponent={<Text style={{color:colors.textMuted,marginTop:20}}>No comments yet. Start the conversation.</Text>} renderItem={({item})=><View style={[styles.comment,{borderBottomColor:colors.border}]}><Text style={{color:colors.text,fontWeight:'700'}}>{item.author}</Text><Text style={{color:colors.text,marginTop:3}}>{item.content}</Text></View>} />
        <View style={styles.composer}><TextInput value={commentText} onChangeText={setCommentText} placeholder="Write a comment..." placeholderTextColor={colors.textMuted} maxLength={500} style={[styles.commentInput,{color:colors.text,borderColor:colors.border}]} /><Pressable onPress={() => { void sendComment(); }} disabled={!commentText.trim() || busy}><Text style={{color:colors.primary,fontWeight:'700'}}>Send</Text></Pressable></View>
      </View>
    </Modal>
  </>;
}
const styles=StyleSheet.create({card:{gap:14},header:{flexDirection:'row',alignItems:'center',gap:10},author:{flex:1,gap:2},name:{fontSize:14,fontWeight:'700'},meta:{fontSize:12},content:{fontSize:14,lineHeight:21},images:{flexDirection:'row',gap:6},postImage:{height:210,borderRadius:12},actions:{flexDirection:'row',gap:24,borderTopWidth:StyleSheet.hairlineWidth,paddingTop:12},action:{flexDirection:'row',alignItems:'center',gap:6},modal:{flex:1,paddingTop:56,paddingHorizontal:18},modalHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingBottom:16},modalTitle:{fontSize:20,fontWeight:'700'},comment:{paddingVertical:12,borderBottomWidth:StyleSheet.hairlineWidth},composer:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12},commentInput:{flex:1,minHeight:44,borderWidth:1,borderRadius:12,paddingHorizontal:12}});
