import PropTypes from 'prop-types'
import Link from 'next/link'
import { Button } from '@mui/material'
import { useRouter } from 'next/router'

export default function NavItem({ title, href, openNewTab }) {
  const { pathname } = useRouter()
  const isActive = pathname === href

  return (
    <Link href={href} passHref legacyBehavior>
      <Button
        component="a"
        target={openNewTab ? '_blank' : '_self'}
        sx={{
          margin: 'auto 0',
          color: 'white',
          display: 'block',
          textDecoration: isActive ? 'underline' : 'none',
          textAlign: 'center',
          '&:hover': {
            backgroundColor: '#fff',
            color: '#3c52b2'
          }
        }}
      >
        {title}
      </Button>
    </Link>
  )
}

NavItem.propTypes = {
  title: PropTypes.string.isRequired,
  href: PropTypes.string.isRequired,
  openNewTab: PropTypes.bool
}
