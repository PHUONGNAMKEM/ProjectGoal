import { Avatar } from "antd";
import { User } from "../../types/UserType";
import { goalImageUrl } from "../../utils/appearance";

interface UserAvatarProps {
    user: Pick<User, 'username' | 'avatar'> | null;
    size?: number;
}

// Profile picture of a user, or the first letter of the username when there is none
const UserAvatar = ({ user, size = 28 }: UserAvatarProps) => {
    const src = goalImageUrl(user?.avatar);
    return (
        <Avatar
            size={size}
            src={src ?? undefined}
            alt={user?.username}
            style={src ? undefined : { backgroundColor: '#1677ff' }}
        >
            {user?.username?.charAt(0).toUpperCase()}
        </Avatar>
    );
};

export default UserAvatar;
