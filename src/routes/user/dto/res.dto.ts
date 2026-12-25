import { CommentEntity } from 'src/entities/comment.entity';
import { VerificationMethod } from 'src/entities/data-types-for-entities';
import { FriendRequestEntity } from 'src/entities/friends-request.entity';
import { NotificationEntity } from 'src/entities/notification.entity';
import { PostEntity } from 'src/entities/post.entity';
import { UserEntity } from 'src/entities/user.entity';

export class ClientGetUserResDTO {
  id: string;
  username: string;
  tastes: string;
  profilePicture: string;
  coverPicture: string;
  // Present only when users request their own account.
  email?: string;
  verificationMethod?: VerificationMethod;
  verificationValue?: string;
  posts?: PostEntity[];
  comments?: CommentEntity[];
  likedPosts?: PostEntity[];
  friends?: UserEntity[];
  sentFriendRequests?: FriendRequestEntity[];
  receivedFriendRequests?: FriendRequestEntity[];
  notifications?: NotificationEntity[];
}
