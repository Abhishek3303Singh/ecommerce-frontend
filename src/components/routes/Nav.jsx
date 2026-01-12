import { Link, useNavigate } from 'react-router-dom'
import '../style/style.css'
import classes from './Nav.module.scss';
import { BiMenuAltRight } from 'react-icons/bi';
import { AiOutlineClose } from 'react-icons/ai';
import { useEffect, useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import { IoMdArrowDropdown } from 'react-icons/io'
import Dropdown from './Dropdown';
import { FaSearch } from 'react-icons/fa'
import cartIcon from '../../images/cart1.png'
const apiUrl = process.env.REACT_APP_API_URL


const Nav = () => {

    const [openMenu, setopenMenu] = useState(false)
    const [dropdown, setDropdown] = useState(false)

    const navigate = useNavigate()
    const [keyword, setKeyword] = useState("");
    const [suggestions, setSuggestion] = useState([])
    const cacheRef = useRef({})
    const { cartItems } = useSelector((state) => state.cart)

    const { user, status, isAuthenticated } = useSelector((state) => state.user)

    const handleSearch = () => {

        if (keyword.trim()) {
            // console.log("keyword",keyword)
            navigate(`/products/${keyword}`)
        }
        else {
            navigate("/products")
        }
    }

    const fetchSuggestion = async (searchKey) => {
        const normalizedKey = searchKey.toLowerCase()
        if (!normalizedKey.trim()) {
            setSuggestion([])
            return;
        }

        // check chache data list

        if (cacheRef.current[normalizedKey]) {
            setSuggestion(cacheRef.current[normalizedKey])
            console.log("cache", cacheRef.current[normalizedKey])
            return;
        }

        // if data is not present inside cache now we can check inside trie to do this i will make an api call

        try {

            const resData = await fetch(`${apiUrl}/api/v1/search/suggestion?keyword=${normalizedKey}`,
                {
                    credentials: "include"
                }
            )

            const suggesinData = await resData.json()

            // cache the responsedata 

            cacheRef.current[normalizedKey] = suggesinData.suggestionName
            setSuggestion(suggesinData.suggestionName)
            console.log("suggestion", suggestions, "sugeston incoming data", suggesinData.suggestionName)


        }
        catch (err) {
            console.log(err)
        }
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchSuggestion(keyword)
        }, 300)

        return () => clearTimeout(timer)
    }, [keyword])
    function toggleHendeler() {
        setopenMenu(!openMenu)
    }



    return (
        <>
            <header className={classes.header}>
                <div className={classes.header__content}>
                    <h4 className={classes.header__content__logo}><Link to='/'>
                        {/* <img src={logo} alt="" /> */}FunHub
                    </Link></h4>



                    <nav className={`${classes.header__content__nav} ${openMenu ? classes.isMenu : ''}`}>
                        <ul>
                            <li ><Link to='/products'>Products</Link> <div><span></span></div></li>
                            {/* <li><Link to='/product'>About</Link></li> */}
                            <li>
                                <Link to='/cart' ><span>{cartItems.length}</span> <img src={cartIcon} alt="" /></Link>
                            </li>
                            {/* <li style={{ marginBottom: "0px" }} className={classes.header__content__nav__auth}>
                                {userAuth ? <Link to='/login'></Link> :
                                    <Link to='/signup' >SignUp</Link>}
                            </li> */}
                            <li style={{ marginBottom: "0px" }} className={classes.header__content__nav__auth}>
                                {isAuthenticated ? '' :
                                    <Link to='/signup' >SignUp</Link>}
                            </li>

                        </ul>
                        {/* <button > */}
                        {isAuthenticated ? <button onClick={() => setDropdown(!dropdown)}>{user && user.name}<IoMdArrowDropdown /> </button>
                            : <button> <Link to='/login'>Login</Link></button>}
                        {/* </button> */}

                    </nav>
                    <div className={classes.header__content__input}><input type="text" placeholder='Search products..'
                        onChange={(e) => setKeyword(e.target.value)} /><button onClick={handleSearch}><FaSearch /></button></div>
                    <div className={classes.header__content__toggle}>

                        {!openMenu ? <BiMenuAltRight onClick={toggleHendeler} /> : <AiOutlineClose onClick={toggleHendeler} />}
                    </div>
                </div>

                <div className={classes.header__dropdownController}>
                    {isAuthenticated && dropdown && <div className='animate__animated animate__flipInX'><Dropdown /></div>}

                </div>

            </header>
            {/* {dropdown&&<Dropdown/>} */}
            <div className={classes.inputSearch}>
                <input type="text" placeholder='Search here...' onChange={(e) => setKeyword(e.target.value)} /> <button onClick={handleSearch} on >search</button>
            </div>

            <div className={classes.suggestinBox}>
                {suggestions.length > 0 && (
                    <ul className={classes.suggestinBox_list}>
                        {suggestions.map((item, index) => (
                            <li
                                key={index}
                                onClick={() => {
                                    navigate(`/products/${item}`);
                                    setSuggestion([]);
                                }}
                            >
                                {item}
                            </li>
                        ))}
                    </ul>
                )}
            </div>



        </>
    )
}
export default Nav;