

import SectionTitle from '@/design-system/components/ui/SectionTitle'
import { Box } from '@mui/material'

function SectionReviewsHeader() {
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
        </Box>
    )
}

export default SectionReviewsHeader
