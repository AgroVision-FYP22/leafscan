
// import { getLatestPostCount, getLatestPosts } from "@/services/forum/post";
// import { Post } from "@/types/forum";
// import { router } from "expo-router";
// import { Earth, Filter, Leaf, Plus, Search } from "lucide-react-native";
// import React, { useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   FlatList,
//   RefreshControl,
//   SafeAreaView,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from "react-native";

// export default function CommunityScreen() {
//   const [posts, setPosts] = useState<Post[]>([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [isRefreshing, setIsRefreshing] = useState(false);
//   const [loadingMore, setLoadingMore] = useState(false);
//   const [start, setStartIndex] = useState(0);
//   const [end, setEndIndex] = useState(5);
//   const postsPerScroll = 5;
//   const [totalPosts, setTotalPosts] = useState(20);
//   const [endReached, setEndReached] = useState(false);

//   useEffect(() => {
//     const getPostsCount = async () => {
//       try {
//         const countResponse = await getLatestPostCount();
//         if (countResponse.errors) {
//           console.error("Failed to fetch post count:", countResponse.errors);
//         }
//         if (countResponse.data) {
//           setTotalPosts(countResponse.data);
//         }
//       } catch (error) {
//         console.error("Error fetching post count:", error);
//       }
//     };
//     getPostsCount();
//   }, []);

//   const filteredPosts = posts.filter(
//     (post) =>
//       post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       post.plant_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       post.tags?.some((tag) =>
//         tag.toLowerCase().includes(searchQuery.toLowerCase())
//       )
//   );

//   useEffect(() => {
//     const fetchPosts = async (start: number, end: number) => {
//       if (start >= totalPosts || start >= end || end >= totalPosts) {
//         return;
//       }
//       try {
//         setLoadingMore(true);
//         const postResponse = await getLatestPosts(start, end);
//         if (postResponse.errors) {
//           console.error("Failed to fetch posts:", postResponse.errors);
//         }
//         if (postResponse.data) {
//           const posts: Post[] = postResponse.data;
//           setPosts((prevPosts) => {
//             const existingIds = new Set(prevPosts.map((post) => post._id));
//             const uniqueNewPosts = posts.filter(
//               (post) => !existingIds.has(post._id)
//             );
//             return [...prevPosts, ...uniqueNewPosts];
//           });
//         }
//       } catch (error) {
//         console.error("Error fetching posts:", error);
//       } finally {
//         setLoadingMore(false);
//       }
//     };
//     fetchPosts(start, end);
//   }, [start, end, totalPosts]);

//   const handleRefresh = async () => {
//     setIsRefreshing(true);
//     // Reset to initial posts
//     setTimeout(() => {
//       setIsRefreshing(false);
//     }, 1000);
//   };

//   const loadMorePosts = () => {
//     if (loadingMore || searchQuery) return;
//     if (end >= totalPosts) {
//       setEndReached(true);
//       return;
//     }

//     setStartIndex(end + 1);
//     setEndIndex(end + postsPerScroll);
//   };

//   const renderPost = ({ item }: { item: Post }) => <PostCard post={item} />;

//   const renderHeader = () => (
//     <View style={styles.header}>
//       <Text style={styles.title}>
//         <Earth color={Colors.primary} /> LeafScan Community
//       </Text>
//       <Text style={styles.subtitle}>Discover, share, and grow together</Text>

//       <View style={styles.searchContainer}>
//         <View style={styles.searchInputContainer}>
//           <Search
//             size={20}
//             color={Colors.textLight}
//             style={styles.searchIcon}
//           />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search posts, plants, or tags..."
//             value={searchQuery}
//             onChangeText={setSearchQuery}
//             placeholderTextColor={Colors.textSecondary}
//           />
//         </View>

//         <TouchableOpacity style={styles.filterButton}>
//           <Filter size={22} color={Colors.primary} />
//         </TouchableOpacity>
//       </View>

//       <View style={styles.sectionHeader}>
//         <Text style={styles.sectionTitle}>
//           {searchQuery
//             ? `Search Results (${filteredPosts.length})`
//             : "Latest Posts"}
//         </Text>
//         <Leaf size={18} color={Colors.primary} style={styles.sectionIcon} />
//       </View>
//     </View>
//   );

//   const renderEmpty = () => (
//     <View style={styles.emptyContainer}>
//       <Text style={styles.emptyTitle}>No posts found</Text>
//       <Text style={styles.emptyText}>
//         {searchQuery
//           ? "Try adjusting your search terms"
//           : "Be the first to share your plant journey!"}
//       </Text>
//     </View>
//   );

//   const renderFooter = () => {
//     if (!loadingMore) return null;

//     return (
//       <View style={styles.loadingFooter}>
//         <ActivityIndicator size="large" color={Colors.primary} />
//         <Text style={styles.loadingText}>Loading more posts...</Text>
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <FlatList
//         data={filteredPosts}
//         renderItem={renderPost}
//         keyExtractor={(item) => item._id}
//         ListHeaderComponent={renderHeader}
//         ListEmptyComponent={renderEmpty}
//         ListFooterComponent={renderFooter}
//         refreshControl={
//           <RefreshControl
//             refreshing={isRefreshing}
//             onRefresh={handleRefresh}
//             tintColor={Colors.primary}
//             colors={[Colors.primary]}
//           />
//         }
//         onEndReached={loadMorePosts}
//         onEndReachedThreshold={0.3}
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={
//           filteredPosts.length === 0 ? styles.emptyList : undefined
//         }
//       />
//       {endReached && (
//         <View style={{ alignItems: "center", padding: Spacing.md }}>
//           <Text style={{ color: Colors.textSecondary }}>
//             You&apos;ve reached the end of the posts.
//           </Text>
//         </View>
//       )}
//       <TouchableOpacity
//         style={styles.newPostButton}
//         onPress={() => {
//           router.push("/(forum)/post/new");
//         }}
//       >
//         <Plus size={24} color="#fff" />
//       </TouchableOpacity>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: Colors.background,
//   },
//   header: {
//     paddingHorizontal: Spacing.lg,
//     paddingTop: Spacing.xl,
//     paddingBottom: Spacing.lg,
//     backgroundColor: Colors.background,
//     borderBottomWidth: 1,
//     borderBottomColor: Colors.borderLight,
//   },
//   title: {
//     fontSize: 30,
//     fontWeight: "800",
//     color: Colors.primary,
//     marginBottom: 4,
//     textAlign: "center",
//   },
//   subtitle: {
//     fontSize: 15,
//     color: Colors.textSecondary,
//     marginBottom: Spacing.lg,
//     textAlign: "center",
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: Spacing.lg,
//   },
//   searchInputContainer: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: Colors.surface,
//     borderRadius: 20,
//     paddingHorizontal: Spacing.md,
//     marginRight: Spacing.sm,
//     shadowColor: Colors.shadow,
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.08,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   searchIcon: {
//     marginRight: Spacing.sm,
//   },
//   searchInput: {
//     flex: 1,
//     height: 46,
//     fontSize: 16,
//     color: Colors.text,
//   },
//   filterButton: {
//     backgroundColor: Colors.surface,
//     width: 48,
//     height: 48,
//     borderRadius: 16,
//     justifyContent: "center",
//     alignItems: "center",
//     shadowColor: Colors.shadow,
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.08,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   sectionHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: Spacing.sm,
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: Colors.text,
//   },
//   sectionIcon: {
//     marginLeft: 8,
//   },

//   emptyContainer: {
//     alignItems: "center",
//     paddingVertical: Spacing.xxl,
//     paddingHorizontal: Spacing.lg,
//   },
//   emptyTitle: {
//     fontSize: 20,
//     fontWeight: "600",
//     color: Colors.text,
//     marginBottom: Spacing.sm,
//   },
//   emptyText: {
//     fontSize: 16,
//     color: Colors.textSecondary,
//     textAlign: "center",
//     lineHeight: 22,
//   },
//   emptyList: {
//     flexGrow: 1,
//   },
//   loadingFooter: {
//     paddingVertical: Spacing.xl,
//     alignItems: "center",
//   },
//   loadingText: {
//     fontSize: 14,
//     color: Colors.textSecondary,
//     marginTop: Spacing.sm,
//     fontWeight: "500",
//   },
//   newPostButton: {
//     position: "absolute",
//     bottom: Spacing.lg,
//     right: Spacing.lg,
//     backgroundColor: Colors.primary,
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     justifyContent: "center",
//     alignItems: "center",
//     shadowColor: Colors.shadow,
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 4.65,
//     elevation: 8,
//   },
// });





import { router } from 'expo-router';
import { Heart, MessageSquare, Plus, Users } from 'lucide-react-native';
import React, { useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function CommunityScreen() {
  useEffect(() => {
    router.replace("/(forum)/");
  }, []
)
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Community</Text>
          <Text style={styles.subtitle}>Connect with fellow plant lovers</Text>
        </View>

        <TouchableOpacity style={styles.createPostButton}>
          <Plus size={20} color="#FFFFFF" strokeWidth={2} />
          <Text style={styles.createPostButtonText}>Ask a Question</Text>
        </TouchableOpacity>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Users size={24} color="#22C55E" strokeWidth={2} />
            <Text style={styles.statNumber}>12.5K</Text>
            <Text style={styles.statLabel}>Members</Text>
          </View>
          <View style={styles.statItem}>
            <MessageSquare size={24} color="#3B82F6" strokeWidth={2} />
            <Text style={styles.statNumber}>3.2K</Text>
            <Text style={styles.statLabel}>Questions</Text>
          </View>
          <View style={styles.statItem}>
            <Heart size={24} color="#EF4444" strokeWidth={2} />
            <Text style={styles.statNumber}>8.7K</Text>
            <Text style={styles.statLabel}>Helpful Answers</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Questions</Text>
          <View style={styles.placeholder}>
            <MessageSquare size={48} color="#D1D5DB" strokeWidth={1.5} />
            <Text style={styles.placeholderTitle}>No questions yet</Text>
            <Text style={styles.placeholderText}>
              Be the first to ask a question and help build our plant care community!
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular Topics</Text>
          <View style={styles.topicsContainer}>
            <TouchableOpacity style={styles.topicTag}>
              <Text style={styles.topicText}>Disease Identification</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.topicTag}>
              <Text style={styles.topicText}>Watering Tips</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.topicTag}>
              <Text style={styles.topicText}>Pest Control</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.topicTag}>
              <Text style={styles.topicText}>Plant Nutrition</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  createPostButton: {
    backgroundColor: '#22C55E',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    marginBottom: 24,
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  createPostButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  placeholder: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  placeholderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 12,
    marginBottom: 8,
  },
  placeholderText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  topicsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  topicTag: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  topicText: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
});


