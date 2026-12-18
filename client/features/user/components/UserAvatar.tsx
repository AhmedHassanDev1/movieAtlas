

import React from 'react'

import { Avatar, Box, styled } from '@mui/material'

export const PrimaryAvatar = styled(Avatar)(() => ({
    width: "clamp(96px, 20vw, 156px)",
    height: "clamp(96px, 20vw, 156px)",
    maxWidth: 156,
    maxHeight: 156
}));


function UserAvatar({ avatar, user_name }: { avatar?: string, user_name?: string }) {

    return (
        <Box>
            {avatar ? (
                <PrimaryAvatar src={avatar} alt={user_name} />
            ) : (
                <PrimaryAvatar sx={{ fontSize: 56, bgcolor: "primary.dark", color: "#fff" }}>
                    {user_name?.charAt(0).toUpperCase()}
                </PrimaryAvatar>
            )}
        </Box>
    )
}

export default UserAvatar
