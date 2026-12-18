

import SectionTitle from '@/design-system/components/ui/SectionTitle'
import { Box } from '@mui/material'
import { ReactNode } from 'react'

function SectionReviewsHeader({ action }: { action: ReactNode }) {
    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
            }}>
            <Box>
                <SectionTitle title="title.sectionReviewsTitle" />
            </Box>
            {action}
        </Box>
    )
}

export default SectionReviewsHeader
