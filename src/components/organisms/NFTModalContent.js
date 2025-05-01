import { Grid, Paper } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Image from 'next/image';
import { styled } from '@mui/system';

// Define the styles using `styled` API instead of `makeStyles`
const Root = styled(Paper)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  margin: '15px 25px',
  [theme.breakpoints.up('sm')]: {
    justifyContent: 'center',
    width: '50%',
  },
}));

const MainContainer = styled(Grid)(({ theme }) => ({
  borderRadius: '3px',
  height: '90vh',
  overflowY: 'scroll',
  flexDirection: 'row-reverse',
  [theme.breakpoints.up('sm')]: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    overflowY: 'hidden',
  },
}));

const ImageContainer = styled(Grid)(({ theme }) => ({
  height: 'inherit',
  [theme.breakpoints.down('sm')]: {
    height: 'auto',
  },
}));

export default function NFTModalContent({ nft, onClick }) {
  const theme = useTheme();

  return (
    <Root>
      <MainContainer container>
        <ImageContainer item>
          <div style={{ position: 'relative', width: '100%', height: '300px' }}>
            <Image
              src={nft.image}
              alt={nft.title}
              layout="responsive" // Use responsive layout instead of fill
              width={500} // You can adjust this based on your image's natural width
              height={500} // You can adjust this based on your image's natural height
              objectFit="contain"
              onClick={onClick}
              sizes="(max-width: 768px) 100vw, 50vw"  // Adjust sizes for responsiveness
            />
          </div>
        </ImageContainer>
      </MainContainer>
    </Root>
  );
}
