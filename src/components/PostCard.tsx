import { StyleSheet, Text, View } from 'react-native';
import { Heart, MessageCircle, MoreHorizontal } from 'lucide-react-native';
import Avatar from './Avatar';
import Card from './Card';
import { useTheme } from '../theme';

export type Post = { id: string; author: string; community: string; time: string; content: string; likes: number; comments: number };

export default function PostCard({ post }: { post: Post }) {
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Avatar name={post.author} size={42} />
        <View style={styles.author}>
          <Text style={[styles.name, { color: colors.text }]}>{post.author}</Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>{post.community} · {post.time}</Text>
        </View>
        <MoreHorizontal color={colors.textMuted} size={22} />
      </View>
      <Text style={[styles.content, { color: colors.text }]}>{post.content}</Text>
      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        <View style={styles.action}><Heart size={18} color={colors.textMuted} /><Text style={[styles.meta, { color: colors.textMuted }]}>{post.likes}</Text></View>
        <View style={styles.action}><MessageCircle size={18} color={colors.textMuted} /><Text style={[styles.meta, { color: colors.textMuted }]}>{post.comments} comments</Text></View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  author: { flex: 1, gap: 2 },
  name: { fontSize: 14, fontWeight: '700' },
  meta: { fontSize: 12 },
  content: { fontSize: 14, lineHeight: 21 },
  actions: { flexDirection: 'row', gap: 24, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
